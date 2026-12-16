import { FileIcon, FileText, Music, Video, Image, Globe, Lock, ArrowUpRight } from 'lucide-react';
import {Link} from "react-router-dom";

const RecentFiles = ({ files }) => {
    // Determine file type icon based on file extension
    const getFileIcon = (fileName) => {
        const extension = fileName.split('.').pop().toLowerCase();

        // Image files
        if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension)) {
            return <Image size={18} className="text-purple-500" />;
        }

        // Video files
        if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(extension)) {
            return <Video size={18} className="text-blue-500" />;
        }

        // Audio files
        if (['mp3', 'wav', 'ogg', 'flac', 'm4a'].includes(extension)) {
            return <Music size={18} className="text-green-500" />;
        }

        // Document files
        if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'md'].includes(extension)) {
            return <FileText size={18} className="text-amber-500" />;
        }

        // Default file icon
        return <FileIcon size={18} className="text-blue-600" />;
    };

    // Format file size
    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        else return (bytes / 1048576).toFixed(1) + ' MB';
    };

    // Format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    return (
        <div className="w-full">
            <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600">Your latest</p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">Recent files <span className="ml-1 text-sm font-medium text-slate-400">{files.length}</span></h2>
                </div>
                <Link to="/my-files" className="soft-button inline-flex items-center gap-1 rounded-xl px-2 py-2 text-xs font-bold text-violet-700 hover:bg-violet-50">
                    View all <ArrowUpRight size={15} />
                </Link>
            </div>

            <div className="surface-card overflow-hidden">
                <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <tr>
                        <th className="px-4 py-3.5 text-left">Name</th>
                        <th className="px-4 py-3.5 text-left">Size</th>
                        <th className="px-4 py-3.5 text-left">Uploaded</th>
                        <th className="px-4 py-3.5 text-left">Sharing</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                    {files.map((file) => (
                        <tr key={file.id} className="file-row">
                            <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50">{getFileIcon(file.name)}</span>
                                    <span className="max-w-[180px] truncate text-sm font-semibold text-slate-800" title={file.name}>
                                            {file.name}
                                        </span>
                                </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-500">
                                {formatFileSize(file.size)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-500">
                                {formatDate(file.uploadedAt)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center">
                                    {file.isPublic ? (
                                        <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                                            <Globe size={13} />
                                            <span>Public</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                            <Lock size={13} />
                                            <span>Private</span>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}

                    {files.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-4 py-12 text-center">
                                <div className="flex flex-col items-center justify-center gap-3">
                                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50"><FileText size={26} className="text-violet-400" /></span>
                                    <p className="font-semibold text-slate-700">Your recent files will show up here.</p>
                                    <p className="max-w-md text-sm text-slate-400">
                                        Upload your first file using the upload panel to get started with CloudShare.
                                    </p>
                                </div>
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </div>
            </div>
        </div>
    );
};

export default RecentFiles;

