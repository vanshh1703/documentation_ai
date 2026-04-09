import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRightCircle, Target, Activity } from 'lucide-react';

const ManualViewer = ({ steps }) => {
  return (
    <div className="flex-1 max-w-4xl mx-auto">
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
        <p className="text-xl font-medium text-slate-400 leading-relaxed">
          Intelligent process steps derived from system design geometry.
        </p>
      </div>

      {steps.length === 0 ? (
        <div className="bg-white rounded-[40px] p-24 text-center border-2 border-dashed border-slate-100">
          <Target size={48} className="text-slate-100 mx-auto mb-6" />
          <p className="text-slate-400 font-bold text-lg">Waiting for workflow synthesis...</p>
        </div>
      ) : (
        <div className="space-y-32 relative">
          {/* Vertical Progress Line */}
          <div className="absolute left-10 top-10 bottom-10 w-0.5 bg-slate-100 hidden md:block" />

          {steps.map((step, index) => (
            <motion.div 
              id={`step-${index}`}
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              className="relative md:pl-24 scroll-mt-24"
            >
              {/* Step Marker */}
              <div className="absolute left-0 top-0 hidden md:flex w-20 h-20 bg-white items-center justify-center">
                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-xl shadow-slate-200">
                  {index + 1}
                </div>
              </div>

              <div className="group">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">
                    Process Step
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-10 group-hover:text-brand-600 transition-colors">
                  {step.title}
                </h3>

                <div className="space-y-6">
                  {step.instructions && step.instructions.map((ins, iidx) => (
                    <motion.div 
                      key={iidx}
                      whileHover={{ x: 10 }}
                      className="p-8 bg-slate-50 border border-slate-100 rounded-[28px] flex items-start gap-6 hover:bg-white hover:shadow-2xl hover:shadow-slate-200 transition-all duration-300"
                    >
                      <div className="mt-1.5 shrink-0">
                        <ArrowRightCircle size={22} className="text-slate-300 group-hover:text-brand-500" />
                      </div>
                      <p className="text-xl font-bold text-slate-700 leading-relaxed italic">
                        "{ins}"
                      </p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-10 flex items-center gap-4 px-4">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                    Process Verification Point
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Manual End */}
      <div className="mt-40 text-center py-20 bg-slate-900 rounded-[60px] text-white">
        <h4 className="text-sm font-black uppercase tracking-[0.3em] opacity-40 mb-4">Documentation complete</h4>
        <p className="text-2xl font-black tracking-tight mb-10 mx-auto max-w-sm leading-tight text-brand-400">
          All system screens have been synthesized into high-level steps.
        </p>
        <button 
          onClick={() => window.print()}
          className="px-12 py-5 bg-white text-slate-900 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-brand-400 transition-all active:scale-95"
        >
          Export Process Guide
        </button>
      </div>
    </div>
  );
};

export default ManualViewer;
