import React from 'react';
import { motion, Reorder } from 'framer-motion';
import { ShieldCheck, ArrowRightCircle, Target, Activity, Plus, Trash2, GripVertical } from 'lucide-react';

const ManualViewer = ({ steps, onUpdate }) => {
  
  const handleStepTitleChange = (index, newTitle) => {
    const updatedSteps = [...steps];
    updatedSteps[index].title = newTitle;
    onUpdate(updatedSteps);
  };

  const handleInstructionChange = (stepIndex, insIndex, newText) => {
    const updatedSteps = [...steps];
    updatedSteps[stepIndex].instructions[insIndex] = newText;
    onUpdate(updatedSteps);
  };

  const addInstruction = (stepIndex) => {
    const updatedSteps = [...steps];
    if (!updatedSteps[stepIndex].instructions) updatedSteps[stepIndex].instructions = [];
    updatedSteps[stepIndex].instructions.push("New instruction step...");
    onUpdate(updatedSteps);
  };

  const removeInstruction = (stepIndex, insIndex) => {
    const updatedSteps = [...steps];
    updatedSteps[stepIndex].instructions.splice(insIndex, 1);
    onUpdate(updatedSteps);
  };

  const addStep = (index) => {
    const updatedSteps = [...steps];
    const newStep = {
      title: "New Process Step",
      instructions: ["Add instructions here..."]
    };
    updatedSteps.splice(index + 1, 0, newStep);
    onUpdate(updatedSteps);
  };

  const removeStep = (index) => {
    if (steps.length <= 1) return;
    const updatedSteps = [...steps];
    updatedSteps.splice(index, 1);
    onUpdate(updatedSteps);
  };

  const handleReorder = (newSteps) => {
    onUpdate(newSteps);
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto pb-40">
      {/* Premium Header */}
      <div className="mb-24 text-center lg:text-left">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-900 rounded-full mb-8">
          <Activity size={14} className="text-brand-400" />
          <span className="text-[10px] font-black text-white uppercase tracking-widest">
            AI Operational Synthesis
          </span>
        </div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-6">
          System Workflow Guide
        </h2>
        <p className="text-xl font-medium text-slate-400 leading-relaxed italic border-l-4 border-brand-400 pl-6 no-print">
          "Intelligent process steps derived from system design geometry. Click any text to edit."
        </p>
        <p className="hidden print:block text-xl font-medium text-slate-400 leading-relaxed italic border-l-4 border-slate-900 pl-6 mb-8 mt-2">
          "Intelligent process steps derived from system design geometry."
        </p>

        {/* 📋 PRINT-ONLY TABLE OF CONTENTS (Fills the blank part on page 1) */}
        <div className="hidden print:block mt-12 mb-16 border-t border-b border-slate-100 py-12">
          <h3 className="text-sm font-black text-slate-900 tracking-[0.3em] uppercase mb-10">Document Index</h3>
          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-end gap-3 group">
                <span className="text-xs font-black text-slate-900 w-8">{idx + 1}.</span>
                <span className="text-sm font-bold text-slate-700 whitespace-nowrap">{step.title}</span>
                <div className="flex-1 border-b border-dotted border-slate-200 mb-1"></div>
                <span className="text-[10px] font-black text-slate-300 uppercase">Process Section</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {steps.length === 0 ? (
        <div className="bg-white rounded-[40px] p-24 text-center border-2 border-dashed border-slate-100">
          <Target size={48} className="text-slate-100 mx-auto mb-6" />
          <p className="text-slate-400 font-bold text-lg">Waiting for workflow synthesis...</p>
        </div>
      ) : (
        <Reorder.Group axis="y" values={steps} onReorder={handleReorder} className="space-y-16 relative">
          {/* Vertical Progress Line */}
          <div className="absolute left-10 top-10 bottom-10 w-0.5 bg-slate-100 hidden md:block" />

          {steps.map((step, index) => (
            <Reorder.Item 
              value={step}
              id={`step-${index}`}
              key={step.title + index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              className="relative md:pl-24 scroll-mt-24"
            >
              {/* Step Marker */}
              <div className="absolute left-0 top-0 hidden md:flex w-20 h-20 bg-white items-center justify-center group/marker">
                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-xl shadow-slate-200 cursor-grab active:cursor-grabbing">
                   {index + 1}
                </div>
              </div>

              <div className="group relative">
                {/* Step Controls */}
                <div className="absolute -left-16 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2 no-print">
                   <button 
                    onClick={() => removeStep(index)}
                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                    title="Remove Step"
                   >
                     <Trash2 size={16} />
                   </button>
                   <button 
                    onClick={() => addStep(index)}
                    className="p-2 bg-brand-50 text-brand-600 rounded-lg hover:bg-brand-600 hover:text-white transition-all shadow-sm"
                    title="Add Step Below"
                   >
                     <Plus size={16} />
                   </button>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">
                    Process Step {index + 1}
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                  <GripVertical size={16} className="text-slate-200 cursor-grab active:opacity-50 no-print" />
                </div>

                <h3 
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => handleStepTitleChange(index, e.target.innerText)}
                  className="text-3xl font-black text-slate-900 tracking-tight mb-10 group-hover:text-brand-600 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-8 rounded-lg"
                >
                  {step.title}
                </h3>

                <div className="space-y-6">
                  {step.instructions && step.instructions.map((ins, iidx) => (
                    <motion.div 
                      key={iidx}
                      whileHover={{ x: 10 }}
                      className="group/ins p-8 bg-slate-50 border border-slate-100 rounded-[28px] flex items-start gap-6 hover:bg-white hover:shadow-2xl hover:shadow-slate-200 transition-all duration-300 relative"
                    >
                      <div className="mt-1.5 shrink-0">
                        <ArrowRightCircle size={22} className="text-slate-300 group-hover:text-brand-500" />
                      </div>
                      <p 
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => handleInstructionChange(index, iidx, e.target.innerText)}
                        className="text-xl font-bold text-slate-700 leading-relaxed italic focus:outline-none flex-1"
                      >
                        {ins}
                      </p>
                      <button 
                         onClick={() => removeInstruction(index, iidx)}
                         className="opacity-0 group-hover/ins:opacity-100 p-2 text-slate-300 hover:text-red-500 transition-all no-print"
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                  
                  <button 
                    onClick={() => addInstruction(index)}
                    className="w-full py-4 border-2 border-dashed border-slate-100 rounded-[28px] text-slate-300 font-black text-xs uppercase tracking-widest hover:border-brand-200 hover:text-brand-400 transition-all flex items-center justify-center gap-2 no-print"
                  >
                    <Plus size={16} /> Add Instruction
                  </button>
                </div>

                <div className="mt-10 flex items-center gap-4 px-4">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                    Process Verification Point
                  </span>
                </div>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}

      {/* Manual End */}
      <div className="mt-40 text-center py-20 bg-slate-900 rounded-[60px] text-white no-print">
        <h4 className="text-sm font-black uppercase tracking-[0.3em] opacity-40 mb-4">Documentation complete</h4>
        <p className="text-2xl font-black tracking-tight mb-10 mx-auto max-w-sm leading-tight text-brand-400">
          All system screens have been synthesized into high-level steps.
        </p>
      </div>
    </div>
  );
};

export default ManualViewer;
