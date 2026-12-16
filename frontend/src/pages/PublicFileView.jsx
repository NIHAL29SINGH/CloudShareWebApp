import {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import {useAuth} from "@clerk/clerk-react";
import { apiClient } from "../util/apiClient.js";
import {apiEndpoints} from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import {CheckCircle2, Copy, Download, File, Info, Share2, ShieldCheck} from "lucide-react";
import LinkShareModal from "../components/LinkShareModal.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const PublicFileView = () => {
    const [file, setFile] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [shareModal, setShareModal] = useState({
        isOpen: false,
        link: ""
    });
    const {getToken} = useAuth();
    const {fileId} = useParams();

    const formatFileSize = (bytes = 0) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
        return `${(bytes / 1073741824).toFixed(2)} GB`;
    };

    useEffect(() => {
        const getFile = async () => {
            setIsLoading(true);
            try {
                // Re-added token fetching and authorization header
                const res = await apiClient.get(
                    apiEndpoints.PUBLIC_FILE_VIEW(fileId)
                );
                setFile(res.data);
                setError(null);
            } catch (err) {
                console.error("Error fetching file:", err);
                setError(
                    "Could not retrieve file. The link may be invalid or the file may have been removed."
                );
            } finally {
                setIsLoading(false);
            }
        };
        getFile();
    }, [fileId, getToken]);

    const handleDownload = async () => {
        try {
            // This endpoint might also require a token depending on your backend setup
            const response = await apiClient.get(
                apiEndpoints.PUBLIC_FILE_DOWNLOAD(fileId),
                {
                    responseType: "blob",
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", file.name); // Use the actual file name
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url); // Clean up the object URL
        } catch (err) {
            console.error("Download failed:", err);
            toast.error("Sorry, the file could not be downloaded.");
        }
    };

    const openShareModal = () => {
        setShareModal({
            isOpen: true,
            link: window.location.href,
        });
    };

    const closeShareModal = () => {
        setShareModal({
            isOpen: false,
            link: "",
        });
    };

    if (isLoading) {
        return (
            <div className="dashboard-shell flex min-h-screen items-center justify-center px-5">
                <div className="surface-card flex items-center gap-4 px-6 py-5">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                    <p className="text-sm font-semibold text-slate-700">Preparing your shared file…</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-shell flex min-h-screen items-center justify-center px-5">
                <div role="alert" className="surface-card max-w-lg p-8 text-center">
                    <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600"><Info size={25} /></span>
                    <h2 className="text-xl font-bold text-slate-900">This link isn’t available</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
                </div>
            </div>
        );
    }

    if (!file) return null;

    return (
        <div className="dashboard-shell min-h-screen">
            <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 px-4 py-4 backdrop-blur-xl sm:px-7">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-lg shadow-violet-500/20"><Share2 size={19} /></span>
                        <div>
                            <span className="block text-base font-bold tracking-tight text-slate-900">Cloud<span className="text-violet-700">Share</span></span>
                            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 sm:block">A file was shared with you</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <button
                            onClick={openShareModal}
                            className="soft-button inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-violet-200 hover:bg-violet-50 sm:px-4 sm:text-sm"
                        >
                            <Copy size={16} /> Copy link
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-7 sm:py-12">
                <div className="mx-auto max-w-3xl">
                    <section className="surface-card overflow-hidden">
                        <div className="relative isolate overflow-hidden bg-gradient-to-br from-[#211d4d] via-[#34296e] to-[#5846b3] px-6 py-12 text-center text-white sm:px-10 sm:py-16">
                            <div className="pointer-events-none absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl" />
                            <span className="ambient-orb mx-auto mb-6 grid h-20 w-20 place-items-center rounded-[26px] border border-white/15 bg-white/10 shadow-xl backdrop-blur"><File size={34} /></span>
                            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-100"><CheckCircle2 size={13} /> Shared securely</p>
                            <h1 className="mx-auto max-w-xl break-words text-2xl font-bold tracking-tight sm:text-3xl">{file.name}</h1>
                            <p className="mt-3 text-sm text-indigo-100/70">{formatFileSize(file.size)} <span className="mx-2">·</span> Shared {new Date(file.uploadedAt).toLocaleDateString()}</p>
                            <button
                                onClick={handleDownload}
                                className="soft-button mt-7 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-950 shadow-xl shadow-black/10 hover:-translate-y-0.5 hover:bg-violet-50"
                            >
                                <Download size={18} /> Download file
                            </button>
                        </div>
                        <div className="grid gap-4 p-5 sm:grid-cols-3 sm:p-7">
                            {[
                                {label: "File type", value: file.type || "Unknown"},
                                {label: "File size", value: formatFileSize(file.size)},
                                {label: "Shared on", value: new Date(file.uploadedAt).toLocaleDateString()},
                            ].map(({label, value}) => (
                                <div key={label} className="rounded-2xl bg-slate-50 p-4">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">{label}</p>
                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/80 p-4 text-sky-900">
                        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-sky-700" />
                        <p className="text-xs leading-5 text-sky-800">This file was shared publicly. Anyone with this link can access and download it.</p>
                    </div>
                </div>
            </main>
            <LinkShareModal
                isOpen={shareModal.isOpen}
                onClose={closeShareModal}
                link={shareModal.link}
                title="Share File"
            />
        </div>
    )
}

export default PublicFileView;
