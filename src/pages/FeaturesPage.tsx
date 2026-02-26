import React from 'react';
import {
    ShieldCheck,
    Database,
    Globe,
    Zap,
    Lock,
    Cpu,
    Activity,
    Server,
    Layout,
    Smartphone,
    ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguageStore } from '../store/useLanguageStore';

const FeaturesPage: React.FC = () => {
    const { t } = useLanguageStore();

    const features = [
        {
            title: t.features.feature1,
            description: t.features.feature1Desc,
            icon: ShieldCheck,
            color: "text-primary-600",
            bg: "bg-primary-50"
        },
        {
            title: t.features.feature2,
            description: t.features.feature2Desc,
            icon: Activity,
            color: "text-blue-600",
            bg: "bg-blue-50"
        },
        {
            title: t.features.feature3,
            description: t.features.feature3Desc,
            icon: Database,
            color: "text-slate-900",
            bg: "bg-slate-100"
        },
        {
            title: t.features.feature4,
            description: t.features.feature4Desc,
            icon: Globe,
            color: "text-green-600",
            bg: "bg-green-50"
        },
        {
            title: t.features.feature5,
            description: t.features.feature5Desc,
            icon: Lock,
            color: "text-indigo-600",
            bg: "bg-indigo-50"
        },
        {
            title: t.features.feature6,
            description: t.features.feature6Desc,
            icon: Server,
            color: "text-orange-600",
            bg: "bg-orange-50"
        }
    ];

    return (
        <div className="bg-slate-50 min-h-screen pt-32 pb-48 selection:bg-primary-200">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center max-w-3xl mx-auto mb-32"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.3em] mb-8">
                        <Zap className="w-3 h-3 text-primary-400" />
                        {t.features.badge}
                    </div>
                    <h1 className="mb-8">{t.features.title} <br /> <span className="text-primary-600 italic">{t.features.titleAccent}</span></h1>
                    <p className="text-xl text-slate-500 font-medium leading-relaxed">
                        {t.features.desc}
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {features.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="card-premium group"
                        >
                            <div className={`${feature.bg} ${feature.color} w-16 h-16 rounded-3xl flex items-center justify-center mb-10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                                <feature.icon className="w-8 h-8" />
                            </div>
                            <h3 className="mb-4 text-2xl font-black uppercase tracking-tighter">{feature.title}</h3>
                            <p className="text-slate-500 font-medium leading-relaxed mb-8">{feature.description}</p>
                            <div className="h-px bg-slate-100 w-full mb-8" />
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-primary-600 transition-colors">Operational Protocol 1.0</p>
                        </motion.div>
                    ))}
                </div>

                {/* Industrial Architecture Section */}
                <div className="mt-48 bg-slate-900 rounded-[64px] p-12 lg:p-24 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-[120px]" />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div>
                            <h2 className="text-white mb-10">{t.features.archTitle} <br /> <span className="text-primary-400">{t.features.archTitleAccent}</span></h2>
                            <p className="text-slate-400 text-lg font-medium leading-relaxed mb-12">
                                {t.features.archDesc}
                            </p>

                            <div className="space-y-8">
                                <div className="flex gap-6 items-start">
                                    <div className="bg-white/10 p-4 rounded-2xl text-white">
                                        <Layout className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-white font-black uppercase tracking-widest text-sm mb-1">{t.features.webConsole}</p>
                                        <p className="text-slate-500 text-sm font-medium">{t.features.webConsoleDesc}</p>
                                    </div>
                                </div>
                                <div className="flex gap-6 items-start">
                                    <div className="bg-white/10 p-4 rounded-2xl text-white">
                                        <Smartphone className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-white font-black uppercase tracking-widest text-sm mb-1">{t.features.mobileEdge}</p>
                                        <p className="text-slate-500 text-sm font-medium">{t.features.mobileEdgeDesc}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-10 rounded-[48px] shadow-2xl">
                                <pre className="text-primary-400 font-mono text-xs leading-relaxed overflow-x-auto">
                                    {`// Cryptographic Anchor Protocol
public String anchor(UUID batchId) {
    String root = calculateMerkleRoot(batchId);
    return blockchain.broadcast({
        "type": "MANIFEST_V1",
        "root": root,
        "timestamp": now()
    });
}`}
                                </pre>
                            </div>
                            <div className="absolute -bottom-10 -right-10 bg-primary-600 p-8 rounded-[40px] shadow-2xl animate-float">
                                <Cpu className="w-10 h-10 text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-48 text-center">
                    <h2 className="mb-12">{t.features.joinTitle}</h2>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <Link to="/register" className="btn-primary px-12 py-5 shadow-2xl shadow-slate-900/40">
                            {t.features.joinCta}
                            <ArrowRight className="ml-3 w-5 h-5" />
                        </Link>
                        <Link to="/" className="btn-outline px-12 py-5 bg-white">
                            {t.features.joinBack}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeaturesPage;
