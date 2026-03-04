import React from 'react';
import { Link } from 'react-router-dom';
import { Ship, ShieldAlert, ArrowLeft } from 'lucide-react';

const NotFoundPage: React.FC = () => {
    return (
        <div className="min-h-screen mesh-gradient flex items-center justify-center p-6 selection:bg-primary-200 selection:text-primary-900">
            <div className="max-w-2xl w-full premium-glass p-16 rounded-[64px] shadow-2xl text-center relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 transition-transform duration-1000 rotate-12">
                    <ShieldAlert className="w-64 h-64" />
                </div>

                <div className="relative z-10 flex flex-col items-center">
                    <div className="bg-slate-900 w-24 h-24 rounded-[40px] flex items-center justify-center text-primary-400 shadow-2xl shadow-slate-900/20 mb-10 group-hover:rotate-12 transition-transform duration-500">
                        <Ship className="h-12 w-12" />
                    </div>

                    <h1 className="text-[120px] font-black tracking-tighter leading-none bg-gradient-to-br from-slate-900 via-slate-700 to-slate-400 bg-clip-text text-transparent mb-4">
                        404
                    </h1>

                    <h2 className="text-2xl font-black text-slate-800 uppercase tracking-widest mb-6 border-b-2 border-primary-500 pb-4">
                        Page Missing or Restricted
                    </h2>

                    <p className="text-slate-500 font-medium mb-12 max-w-md mx-auto leading-relaxed">
                        The designated quadrant of the CRONOS grid cannot be found or you lack the proper clearance level to view this module.
                    </p>

                    <Link to="/" className="btn-primary py-5 px-10 text-sm flex items-center gap-3 shadow-2xl shadow-primary-900/30">
                        <ArrowLeft className="w-5 h-5" />
                        Return to Command Center
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;
