import { ArrowUpFromLine, Check, FileIcon, Loader2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useRef } from 'react';

const UploadBox = ({ files, onFileChange, onUpload, uploading, onRemoveFile, remainingCredits, isUploadDisabled }) => {
    const fileInputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const droppedFiles = Array.from(e.dataTransfer.files);
        if (droppedFiles.length > 0) {
            // Create a new event-like object with the files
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

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
        else return (bytes / 1048576).toFixed(2) + ' MB';
    };

    return (
        <div className="mx-auto w-full max-w-4xl">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-600">Add to your workspace</p>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Upload files</h2>
                    <p className="mt-2 text-sm text-slate-500">Drop it here. It’s ready wherever you are.</p>
                </div>
                <div className="flex items-center gap-2 self-start rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-sm sm:self-auto">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-50 text-violet-600"><Sparkles size={16} /></span>
                    <span className="text-sm font-semibold text-slate-800">{remainingCredits} <span className="font-medium text-slate-500">credits left</span></span>
                </div>
            </div>

            <div
                className="upload-dropzone group relative cursor-pointer overflow-hidden rounded-[28px] border-2 border-dashed border-violet-200 px-5 py-12 text-center sm:px-10 sm:py-16"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={handleBrowseClick}
            >
                <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-violet-200/30 blur-3xl transition-colors group-hover:bg-indigo-200/50" />
                <div className="pointer-events-none relative flex flex-col items-center justify-center">
                    <div className="ambient-orb mb-6 grid h-[76px] w-[76px] place-items-center rounded-[26px] bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-xl shadow-violet-600/25">
                        <ArrowUpFromLine size={31} strokeWidth={1.8} />
                    </div>
                    <p className="text-xl font-bold tracking-tight text-slate-900">Drag your files into the drop zone</p>
                    <p className="mb-5 mt-2 text-sm text-slate-500">or <span className="font-semibold text-violet-700">browse your device</span></p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={onFileChange}
                        className="hidden"
                        accept="*/*"
                        max={5}
                    />
                    <div className="flex flex-wrap justify-center gap-2 text-[11px] font-medium text-slate-400">
                        <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5">Up to 5 files</span>
                        <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-1.5">Any file type</span>
                        <span className="flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50/80 px-3 py-1.5 text-emerald-700"><ShieldCheck size={13} /> Private by default</span>
                    </div>
                </div>
            </div>

            {files.length > 0 && (
                <div className="mt-7">
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800">Ready to upload <span className="ml-1 text-slate-400">({files.length})</span></h3>
                        <span className="text-xs text-slate-400">Remove anything you don’t need</span>
                    </div>
                    <div className="surface-card overflow-hidden">
                        {files.map((file, index) => (
                            <div key={index} className="file-row flex items-center justify-between border-b border-slate-100 p-4 last:border-b-0">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600"><FileIcon size={18} /></span>
                                    <div>
                                        <p className="max-w-[65vw] truncate text-sm font-semibold text-slate-800 sm:max-w-md">{file.name}</p>
                                        <p className="mt-0.5 text-xs text-slate-400">{formatFileSize(file.size)}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onRemoveFile(index);
                                    }}
                                    aria-label={`Remove ${file.name}`}
                                    className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                    disabled={uploading}
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {files.length > 0 && (
                <div className="mt-5">
                    <button
                        onClick={onUpload}
                        disabled={uploading || isUploadDisabled}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 py-4 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-600/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {uploading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                <span>Uploading your files...</span>
                            </>
                        ) : (
                            <><Check size={18} /><span>Upload {files.length} {files.length === 1 ? 'file' : 'files'}</span></>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
};

export default UploadBox;
