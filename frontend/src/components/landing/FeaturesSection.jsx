import {ArrowUpCircle, Clock, CreditCard, FileText, Share2, Shield} from "lucide-react";

const FeaturesSection = ({features}) => {
    const renderIcon = (iconName, iconColor) => {
        const iconProps = {size: 25, className: iconColor};

        switch (iconName) {
            case 'ArrowUpCircle':
                return <ArrowUpCircle {...iconProps} />;
            case 'Shield':
                return <Shield {...iconProps} />;
            case 'Share2':
                return <Share2 {...iconProps} />;
            case 'CreditCard':
                return <CreditCard {...iconProps} />;
            case 'FileText':
                return <FileText {...iconProps} />;
            case 'Clock':
                return <Clock {...iconProps} />;
            default:
                return <FileText {...iconProps} />;
        }
    }
    return (
        <div className="bg-white py-20 sm:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">Made for everyday flow</p>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                        Everything, in its right place
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">
                        A thoughtfully simple toolkit for keeping your files close and sharing them with confidence.
                    </p>
                </div>
                <div className="mt-16">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature, index) => (
                            <div key={index} className="interactive-card rounded-[24px] border border-slate-100 bg-white p-6 shadow-sm shadow-slate-900/[0.03]">
                                <div className="flow-root">
                                    <div>
                                        <div className="inline-flex items-center justify-center rounded-2xl bg-violet-50 p-3.5">
                                            {renderIcon(feature.iconName, feature.iconColor)}
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FeaturesSection;
