import {
    Copy,
    Download,
    Eye,
    Globe,
    Lock,
    Trash2
} from "lucide-react";

const FileListRow = ({ file, onDownload, onDelete, onTogglePublic, onShareLink, getFileIcon }) => {
    const formatFileSize = (bytes = 0) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
        return `${(bytes / 1073741824).toFixed(2)} GB`;
    };

    return (
        <tr key={file.id} className="file-row">
            <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-slate-800">
                <div className="flex items-center gap-3">
                    {getFileIcon(file)}
                    <span className="max-w-[280px] truncate">{file.name}</span>
                </div>
            </td>
            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                {formatFileSize(file.size)}
            </td>
            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-500">
                {new Date(file.uploadedAt).toLocaleDateString()}
            </td>
            <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        onClick={() => onTogglePublic(file)}
                        aria-label={file.isPublic ? `Make ${file.name} private` : `Share ${file.name} publicly`}
                        className="group flex cursor-pointer items-center gap-2">
                        {file.isPublic ? (
                            <>
                                <Globe size={16} className="text-green-500" />
                                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 group-hover:bg-emerald-100">Public</span>
                            </>
                        ) : (
                            <>
                                <Lock size={16} className="text-gray-500" />
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 group-hover:bg-slate-200">Private</span>
                            </>
                        )}
                    </button>
                    {file.isPublic && (
                        <button
                            type="button"
                            onClick={() => onShareLink(file.id)}
                            aria-label={`Copy share link for ${file.name}`}
                            className="group flex cursor-pointer items-center gap-2 text-violet-600">
                            <Copy size={16} />
                            <span className="group-hover:underline">Share link</span>
                        </button>
                    )}
                </div>
            </td>
            <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
                <div className="grid grid-cols-3 gap-4">
                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={() => onDownload(file)}
                            aria-label={`Download ${file.name}`}
                            title="Download"
                            className="text-slate-400 transition-colors hover:text-violet-700">
                            <Download size={18} />
                        </button>
                    </div>
                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={() => onDelete(file.id)}
                            aria-label={`Delete ${file.name}`}
                            title="Delete"
                            className="text-slate-400 transition-colors hover:text-rose-600">
                            <Trash2 size={18} />
                        </button>
                    </div>
                    <div className="flex justify-center">
                        {file.isPublic ? (
                            <a
                                href={`/file/${file.id}`}
                                aria-label={`View ${file.name}`}
                                title="View File"
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-400 transition-colors hover:text-violet-700">
                                <Eye size={18} />
                            </a>
                        ) : (
                            <span className="w-[18px]"></span>
                        )}
                    </div>
                </div>
            </td>
        </tr>
    );
};

export default FileListRow;
