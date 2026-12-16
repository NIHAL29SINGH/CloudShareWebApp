import {Copy, Download, Eye, FileIcon, FileText, Globe, Image, Lock, Music, Trash2, Video} from "lucide-react";

const FileCard = ({file, onDelete, onTogglePublic, onDownload, onShareLink}) => {
    const getFileIcon = (file) => {
        const extenstion = file.name.split('.').pop().toLowerCase();

        if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extenstion)) {
            return <Image size={24} className="text-purple-500" />
        }

        if (['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(extenstion)) {
            return <Video size={24} className="text-blue-500" />
        }

        if (['mp3', 'wav', 'ogg', 'flac', 'm4a'].includes(extenstion)) {
            return <Music size={24} className="text-green-500" />
        }

        if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(extenstion)) {
            return <FileText size={24} className="text-amber-500" />
        }

        return <FileIcon size={24} className="text-purple-500" />
    }

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        else return (bytes / 1048576).toFixed(1) + ' MB';
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric'});
    }

    return (
        <div
            className="surface-card group relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            {/* File preview area */}
            <div className="file-card-preview relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#f3f0ff] via-[#f7f6ff] to-[#e9eaff] p-4">
                <div className="ambient-orb absolute h-24 w-24 rounded-full bg-white/70 blur-2xl" />
                <div className="relative grid h-16 w-16 place-items-center rounded-[22px] border border-white/80 bg-white/75 shadow-xl shadow-violet-900/5">
                    {getFileIcon(file)}
                </div>
            </div>

            {/* Public/private badgge*/}
            <div className="absolute top-2 right-2">
                <div className={`rounded-full border border-white/70 p-2 shadow-sm backdrop-blur ${file.isPublic ? 'bg-emerald-50/90': 'bg-white/90'}`} title={file.isPublic ? "Public": "Private"}>
                    {file.isPublic ? (
                        <Globe size={14} className="text-green-600" />
                    ): (
                        <Lock size={14} className="text-gray-600" />
                    )}
                </div>
            </div>

            {/* File info */}
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div className="overflow-hidden">
                        <h3 title={file.name} className="truncate text-sm font-semibold text-slate-900">
                            {file.name}
                        </h3>
                        <p className="mt-1.5 text-xs text-slate-400">
                            {formatFileSize(file.size)} . {formatDate(file.uploadedAt)}
                        </p>
                    </div>
                </div>
            </div>

            {/* action button */}
            <div className="pointer-events-auto absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#17142e]/85 via-[#17142e]/30 to-transparent p-4 opacity-100 transition-opacity duration-300 md:pointer-events-none md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
                <div className="flex w-full justify-center gap-2">
                    {file.isPublic && (
                        <button
                            type="button"
                            onClick={() => onShareLink(file.id)}
                            aria-label={`Copy share link for ${file.name}`}
                            title="Share Link"
                            className="cursor-pointer rounded-xl bg-white/90 p-2.5 text-violet-600 transition-colors hover:bg-white">
                            <Copy size={18} />
                        </button>
                    )}

                    {file.isPublic && (
                        <a href={`/file/${file.id}`} title="View File" target="_blank" rel="noreferrer" className="rounded-xl bg-white/90 p-2.5 text-slate-700 transition-colors hover:bg-white">
                            <Eye size={18} />
                        </a>
                    )}

                    <button
                        type="button"
                        onClick={() => onDownload(file)}
                        aria-label={`Download ${file.name}`}
                        title="Download"
                        className="cursor-pointer rounded-xl bg-white/90 p-2.5 text-emerald-600 transition-colors hover:bg-white">
                        <Download size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onTogglePublic(file)}
                        aria-label={file.isPublic ? `Make ${file.name} private` : `Share ${file.name} publicly`}
                        title={file.isPublic ? "Make Private": "Make Public"}
                        className="cursor-pointer rounded-xl bg-white/90 p-2.5 text-amber-600 transition-colors hover:bg-white">
                        {file.isPublic ? <Lock size={18}/>: <Globe size={18} />}
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(file.id)}
                        aria-label={`Delete ${file.name}`}
                        title="Delete"
                        className="cursor-pointer rounded-xl bg-white/90 p-2.5 text-rose-600 transition-colors hover:bg-white">
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default FileCard;