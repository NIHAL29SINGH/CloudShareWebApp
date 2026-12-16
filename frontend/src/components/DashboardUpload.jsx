import { X, FileIcon, Loader2, UploadCloud } from 'lucide-react';
import { useRef, useState } from 'react';

const DashboardUpload = ({ files, onFileChange, onUpload, uploading, onRemoveFile, remainingUploads }) => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
            const mockEvent = {
                target: {
                    files: droppedFiles
                }
            };
            onFileChange(mockEvent);
        }
    };

    const handleBrowseClick = () => {
        fileInputRef.current.click();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBrowseClick();
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
        else return (bytes / 1048576).toFixed(2) + ' MB';
    };

    return (
        <div className="w-full">
            <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600">Quick action</p>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">Upload files</h2>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Add something new to your drive.</p>
                </div>
                <div className="rounded-xl bg-violet-50 px-3 py-2 text-right">
                    <p className="text-lg font-bold leading-none text-violet-700">{remainingUploads}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-violet-500">left</p>
                </div>
            </div>

            <div
                role="button"
                tabIndex={0}
                aria-label="Choose files to upload"
                onKeyDown={handleKeyDown}
                onDragOver={handleDragOver}
                onDragEnter={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setIsDragging(false);
                }}
                onDrop={handleDrop}
                onClick={handleBrowseClick}
                className={`upload-dropzone cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center outline-none transition-all ${isDragging ? "border-violet-500 bg-violet-50 shadow-lg shadow-violet-500/10" : "border-slate-200 bg-slate-50/70 hover:border-violet-300"}`}
            >
                <div className="flex flex-col items-center justify-center">
                    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white text-violet-600 shadow-sm">
                        <UploadCloud size={22} />
                    </div>
                    <p className="mb-1 text-sm font-semibold text-slate-800">{isDragging ? "Drop your files here" : "Drag files here"}</p>
                    <p className="text-xs text-slate-500">or <span className="font-semibold text-violet-700">browse your device</span></p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={onFileChange}
                        className="hidden"
                        accept="*/*"
                        max={5}
                    />
                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wide text-slate-400">Up to 5 files · Private by default</p>
                </div>
            </div>

            {files.length > 0 && (
                <div className="mt-4">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Selected files ({files.length})</h3>
                    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
                        {files.map((file, index) => (
                            <div key={`${file.name}-${file.lastModified}`} className="file-row flex items-center justify-between border-b border-slate-100 p-3 last:border-b-0">
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600"><FileIcon size={16} /></span>
                                    <div>
                                        <p className="max-w-[150px] truncate text-xs font-semibold text-slate-800">{file.name}</p>
                                        <p className="text-[11px] text-slate-400">{formatFileSize(file.size)}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemoveFile(index);
                                    }}
                                    aria-label={`Remove ${file.name}`}
                                    className="soft-button rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                    disabled={uploading}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {files.length > 0 && (
                <div className="mt-3">
                    <button
                        onClick={onUpload}
                        disabled={uploading || files.length === 0}
                        className="soft-button mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {uploading ? (
                            <>
                                <Loader2 size={16} className="animate-spin" />
                                <span>Uploading...</span>
                            </>
                        ) : (
                            <span>Upload {files.length} File(s)</span>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
};

export default DashboardUpload;