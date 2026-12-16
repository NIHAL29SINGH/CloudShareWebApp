import DashboardLayout from "../layout/DashboardLayout.jsx";
import {useAuth} from "@clerk/clerk-react";
import {useContext, useEffect, useState} from "react";
import {UserCreditsContext} from "../context/UserCreditsContext.jsx";
import { apiClient } from "../util/apiClient.js";
import {apiEndpoints} from "../util/apiEndpoints.js";
import {ArrowRight, Files, HardDrive, ShieldCheck, Sparkles, UploadCloud} from "lucide-react";
import DashboardUpload from "../components/DashboardUpload.jsx";
import RecentFiles from "../components/RecentFiles.jsx";
import {useUser} from "@clerk/clerk-react";
import {Link} from "react-router-dom";

const formatStorage = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const Dashboard = () => {
    const [files, setFiles] = useState([]);
    const [uploadFiles, setUploadFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [remainingUploads, setRemainingUploads] = useState(5);
    const [driveStats, setDriveStats] = useState({fileCount: 0, totalStorage: 0});
    const {getToken} = useAuth();
    const {credits, fetchUserCredits} = useContext(UserCreditsContext);
    const {user} = useUser();
    const MAX_FILES = 5;

    useEffect(() => {
        const fetchRecentFiles = async () => {
            setLoading(true);
            try {
                const token = await getToken();
                // Use the existing endpoint that we know works
                const res = await apiClient.get(apiEndpoints.FETCH_FILES, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    }
                });

                const fileList = Array.isArray(res.data)
                    ? res.data
                    : Array.isArray(res.data?.files)
                        ? res.data.files
                        : [];

                setDriveStats({
                    fileCount: fileList.length,
                    totalStorage: fileList.reduce((total, file) => total + (Number(file.size) || 0), 0),
                });

                // Sort by uploadedAt and take only the 5 most recent files
                const sortedFiles = fileList.sort((a, b) =>
                    new Date(b.uploadedAt) - new Date(a.uploadedAt)
                ).slice(0, 5);
                setFiles(sortedFiles);
            } catch (error) {
                console.error("Error fetching recent files:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecentFiles();
    }, [getToken]);

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);

        // Check if adding these files would exceed the limit
        if (uploadFiles.length + selectedFiles.length > MAX_FILES) {
            setMessage(`You can only upload a maximum of ${MAX_FILES} files at once.`);
            setMessageType('error');
            return;
        }

        // Add the new files to the existing files
        setUploadFiles(prevFiles => [...prevFiles, ...selectedFiles]);
        setMessage('');
        setMessageType('');
    };

    // Remove a file from the upload list
    const handleRemoveFile = (index) => {
        setUploadFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
        setMessage('');
        setMessageType('');
    };

    // Calculate remaining uploads
    useEffect(() => {
        setRemainingUploads(MAX_FILES - uploadFiles.length);
    }, [uploadFiles]);

    // Handle file upload
    const handleUpload = async () => {
        if (uploadFiles.length === 0) {
            setMessage('Please select at least one file to upload.');
            setMessageType('error');
            return;
        }

        if (uploadFiles.length > MAX_FILES) {
            setMessage(`You can only upload a maximum of ${MAX_FILES} files at once.`);
            setMessageType('error');
            return;
        }

        setUploading(true);
        setMessage('Uploading files...');
        setMessageType('info');

        const formData = new FormData();
        uploadFiles.forEach(file => formData.append('files', file));

        try {
            const token = await getToken();
            await apiClient.post(apiEndpoints.UPLOAD_FILE, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setMessage('Files uploaded successfully!');
            setMessageType('success');
            setUploadFiles([]);

            // Refresh the recent files list
            const res = await apiClient.get(apiEndpoints.FETCH_FILES, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });

            const fileList = Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.data?.files)
                    ? res.data.files
                    : [];

            setDriveStats({
                fileCount: fileList.length,
                totalStorage: fileList.reduce((total, file) => total + (Number(file.size) || 0), 0),
            });

            // Sort by uploadedAt and take only the 5 most recent files
            const sortedFiles = fileList.sort((a, b) =>
                new Date(b.uploadedAt) - new Date(a.uploadedAt)
            ).slice(0, 5);

            setFiles(sortedFiles);

            // Refresh user credits immediately after successful upload
            await fetchUserCredits();
        } catch (error) {
            console.error('Error uploading files:', error);
            setMessage(error.response?.data?.message || 'Error uploading files. Please try again.');
            setMessageType('error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <DashboardLayout activeMenu="Dashboard">
            <div className="mx-auto max-w-[1440px] space-y-7">
                <section className="relative isolate overflow-hidden rounded-[30px] bg-[#211d4d] px-6 py-8 text-white shadow-2xl shadow-indigo-950/10 sm:px-9 sm:py-10">
                    <div className="pointer-events-none absolute -right-10 -top-32 -z-10 h-80 w-80 rounded-full bg-violet-500/30 blur-3xl" />
                    <div className="pointer-events-none absolute bottom-[-8rem] right-1/4 -z-10 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
                    <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-100">
                                <Sparkles size={14} /> YOUR PERSONAL CLOUD
                            </span>
                            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                                Good to see you{user?.firstName ? `, ${user.firstName}` : ""}
                            </h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100/75 sm:text-base">
                                Everything you need to keep your files close, organized, and ready to share.
                            </p>
                        </div>
                        <Link
                            to="/my-files"
                            className="soft-button inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 shadow-lg shadow-black/10 hover:-translate-y-0.5 hover:bg-violet-50 md:self-auto"
                        >
                            Open my files <ArrowRight size={17} />
                        </Link>
                    </div>
                </section>

                <section aria-label="Storage overview" className="grid gap-4 sm:grid-cols-3">
                    {[
                        {label: "Files in your drive", value: driveStats.fileCount, detail: "Your cloud library", icon: Files, style: "bg-violet-50 text-violet-700"},
                        {label: "Storage used", value: formatStorage(driveStats.totalStorage), detail: "Across all your files", icon: HardDrive, style: "bg-sky-50 text-sky-700"},
                        {label: "Upload credits", value: Number.isFinite(credits) ? credits : "—", detail: "Ready when you are", icon: UploadCloud, style: "bg-emerald-50 text-emerald-700"},
                    ].map(({label, value, detail, icon: Icon, style}) => (
                        <article key={label} className="surface-card interactive-card flex items-center gap-4 p-5 sm:p-6">
                            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${style}`}><Icon size={22} /></span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
                                <p className="mt-1 truncate text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                                <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
                            </div>
                        </article>
                    ))}
                </section>

                {message && (
                    <div role="status" className={`flex items-center gap-3 rounded-2xl border p-4 ${
                        messageType === 'error' ? 'bg-red-50 text-red-700' :
                            messageType === 'success' ? 'bg-green-50 text-green-700' :
                                'bg-purple-50 text-purple-700'
                    }`}>
                        {message}
                    </div>
                )}
                <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.4fr)]">
                    <section className="surface-card p-5 sm:p-6">
                        <DashboardUpload
                            files={uploadFiles}
                            onFileChange={handleFileChange}
                            onUpload={handleUpload}
                            uploading={uploading}
                            onRemoveFile={handleRemoveFile}
                            remainingUploads={remainingUploads}
                        />
                    </section>

                    <section>
                        {loading ? (
                            <div className="surface-card flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
                                <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-600"><span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" /></span>
                                <p className="font-semibold text-slate-800">Getting your drive ready</p>
                                <p className="mt-1 text-sm text-slate-500">Your latest files will appear here.</p>
                            </div>
                        ) : <RecentFiles files={files} />}
                    </section>
                </div>
                <div className="flex items-center justify-center gap-2 pb-2 text-xs font-medium text-slate-400">
                    <ShieldCheck size={15} className="text-emerald-600" /> Your files are private unless you choose to share them.
                </div>
            </div>
        </DashboardLayout>
    )
}

export default Dashboard;
