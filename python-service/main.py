import fitz  # PyMuPDF
import re
import os
import shutil
import uuid
import gc
from groq import Groq
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from typing import List, Dict, Tuple
from jinja2 import Template

# Load environment variables
load_dotenv()

app = FastAPI()

# Configuration for Groq AI
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY)
GROQ_MODEL = "llama-3.3-70b-versatile"

# Directory to store temp uploads
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "temp_uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

HTML_TEMPLATE = """
<!DOCTYPE html><html><head><style>
body { font-family: 'Inter', sans-serif; padding: 80px; background: #ffffff; color: #1e293b; max-width: 800px; margin: 0 auto; line-height: 1.8; }
header { border-bottom: 2px solid #f1f5f9; padding-bottom: 40px; margin-bottom: 60px; }
h1 { font-size: 2.5rem; font-weight: 900; letter-spacing: -0.04em; color: #0f172a; margin: 0; }
.subtitle { color: #64748b; font-size: 1.1rem; font-weight: 500; }
.workflow-step { margin-bottom: 80px; }
.step-header { display: flex; align-items: center; gap: 20px; margin-bottom: 30px; }
.step-num { background: #0f172a; color: white; width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1rem; }
.step-title { font-size: 1.5rem; font-weight: 800; color: #0f172a; letter-spacing: -0.02em; text-transform: capitalize; }
.instructions { list-style: none; padding: 0; margin: 0; }
.instructions li { padding: 20px 30px; background: #f8fafc; border-left: 4px solid #0f172a; border-radius: 0 16px 16px 0; margin-bottom: 15px; font-size: 1.2rem; font-weight: 600; color: #334155; }
footer { margin-top: 120px; text-align: center; border-top: 2px solid #f1f5f9; padding-top: 40px; color: #94a3b8; font-size: 0.9rem; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em; }
</style></head><body>
<header><h1>Operational Workflow Guide</h1><p class="subtitle">Intelligent process steps extracted from system design</p></header>
{% for step in steps %}<div class="workflow-step">
<div class="step-header">
<div class="step-num">{{ loop.index }}</div><div class="step-title">{{ step.title }}</div>
</div>
<ul class="instructions">{% for ins in step.instructions %}<li class="group">{{ ins }}</li>{% endfor %}</ul>
</div>{% endfor %}
<footer>End of Workflow Guide</footer>
</body></html>
"""

def generate_abstract_workflow(title: str, labels: List[str]) -> List[str]:
    """Use AI to synthesize 'raw data' into 'abstract steps'."""
    try:
        # Prompt designed to IGNROE raw data values and focus on logically understanding the goal
        prompt = f"""You are a senior process analyst. I will give you a list of UI elements found on a screen.
Ignore specific data values (like IDs, dates, or prices). 
Instead, understand the 'Purpose' of this screen and write 2-3 'High-Level Workflow Steps' that a user needs to take.

Screen Context Hint: {title}
UI Elements Detected: {', '.join(labels[:20])}

Output Format:
- Step 1 description
- Step 2 description"""
        
        completion = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3, max_tokens=250
        )
        raw = completion.choices[0].message.content
        lines = [l.strip("- ").strip() for l in raw.split("\n") if l.strip().startswith("-")]
        if not lines:
            lines = [l.strip() for l in raw.split("\n") if len(l.strip()) > 10][:3]
        return lines if lines else ["Review the current page context.", "Complete the required system actions."]
    except Exception as e:
        print(f"Workflow Logic Error: {e}")
        return ["Analyze the displayed information.", "Proceed with the standard system operation."]

def is_valid_label(text: str) -> bool:
    text = text.strip().replace(":", "")
    if not text or not any(c.isalpha() for c in text): return False
    # Filter for human-readable words
    if len(text) > 40 or re.search(r'\d+\.\d{2,}', text): return False
    return True

def cluster_text_into_sections(page) -> List[Tuple[str, List[str]]]:
    """Identify logical screen sections using adaptive clustering."""
    blocks = page.get_text("blocks")
    if not blocks: return []
    valid = [{"rect": fitz.Rect(b[:4]), "text": b[4].strip()} for b in blocks if is_valid_label(b[4].strip())]
    if not valid: return []
    valid.sort(key=lambda x: x["rect"].y0)
    
    clusters = []
    if valid:
        current = [valid[0]]
        for i in range(1, len(valid)):
            # Tighter clustering for more precise step grouping
            if valid[i]["rect"].y0 - current[-1]["rect"].y1 < 250:
                current.append(valid[i])
            else:
                clusters.append(current)
                current = [valid[i]]
        clusters.append(current)
    
    sections = []
    for cluster in clusters:
        labels = [c["text"] for c in cluster]
        title = labels[0]
        for l in labels:
            if l.isupper() and len(l) > 5:
                title = l
                break
        sections.append((title, labels))
    return sections

@app.post("/process-pdf")
async def process_pdf(file: UploadFile = File(...)):
    print(f"--- [AI WORFLOW] Synthesizing: {file.filename} ---")
    job_id = str(uuid.uuid4())
    job_dir = os.path.join(UPLOAD_DIR, job_id)
    os.makedirs(job_dir, exist_ok=True)
    pdf_path = os.path.join(job_dir, file.filename)
    with open(pdf_path, "wb") as buffer: shutil.copyfileobj(file.file, buffer)

    doc = None
    try:
        doc = fitz.open(pdf_path)
        all_workflow_steps = []
        
        for p_idx, page in enumerate(doc):
            sections = cluster_text_into_sections(page)
            print(f"  Page {p_idx+1}: Understanding {len(sections)} sections...")
            
            for title, labels in sections:
                # 🧠 AI Synthesis: Turn raw labels into high-level manual steps
                steps = generate_abstract_workflow(title, labels)
                
                all_workflow_steps.append({
                    "title": title[:50],
                    "instructions": steps
                })
                gc.collect()

        print(f"DONE. Generated {len(all_workflow_steps)} operational steps.")
        template = Template(HTML_TEMPLATE)
        return {
            "job_id": job_id,
            "title": "Operational Guide",
            "steps": all_workflow_steps,
            "html": template.render(steps=all_workflow_steps)
        }
    except Exception as e:
        print(f"Symmetry Error: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})
    finally:
        if doc: doc.close()
        if os.path.exists(job_dir): shutil.rmtree(job_dir)
        gc.collect()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
