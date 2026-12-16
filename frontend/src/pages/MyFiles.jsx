import DashboardLayout from "../layout/DashboardLayout.jsx";
import {useCallback, useEffect, useState} from "react";
import { File, FileIcon, FileText, Grid, Image, List, Music, Video } from "lucide-react";
import {useAuth} from "@clerk/clerk-react";
import { apiClient } from "../util/apiClient.js";
import toast from "react-hot-toast";
import {useNavigate} from "react-router-dom";
import FileCard from "../components/FileCard.jsx";
import {apiEndpoints} from "../util/apiEndpoints.js";
import ConfirmationDialog from "../components/ConfirmationDialog.jsx";
import LinkShareModal from "../components/LinkShareModal.jsx";
import FileListRow from "../components/FileListRow.jsx";

const MyFiles = () => {
    const [files, setFiles] = useState([]);
    const [viewMode, setViewMode] = useState("list");
    const {getToken} = useAuth();
    const navigate = useNavigate();
    const [deleteConfirmation, setDeleteConfirmation] = useState({
        isOpen: false,
        fileId: null
    });
    const [shareModal, setShareModal] = useState({
        isOpen: false,
        fileId: null,
        link: ""
    });

    //fetching the files for a logged in user
    const fetchFiles = useCallback(async () => {
        try {
            const token = await getToken();
            const response = await apiClient.get(apiEndpoints.FETCH_FILES, {headers: {Authorization: `Bearer ${token}`}});
            if (response.status === 200) {
                const fileList = Array.isArray(response.data)
                    ? response.data
                    : Array.isArray(response.data?.files)
                        ? response.data.files
                        : [];
                setFiles(fileList);
            }
        }catch (error) {
            console.error('Error fetching the files from server: ', error);
            toast.error('Error fetching the files from server: ', error.message);
        }
    }, [getToken]);

    //Toggles the public/private status of a file
   const togglePublic = async (fileToUpdate) => {
       try {
           const token = await getToken();

           const response = await apiClient.patch(
               apiEndpoints.TOGGLE_FILE(fileToUpdate.id),
               {},
               {
                   headers: {
                       Authorization: `Bearer ${token}`
                   }
               }
           );

           const updatedFile = response.data;

           setFiles((currentFiles) =>
               currentFiles.map((file) =>
                   file.id === updatedFile.id
                       ? updatedFile
                       : file
               )
           );

       } catch (error) {
           console.error("Error toggling file status:", error);
           toast.error(
               error.response?.data?.message ||
               "Error changing file sharing status"
           );
       }
   };

    //Handle file download
    const handleDownload = async (file) => {
        try {
            const token = await getToken();
            const response = await apiClient.get(apiEndpoints.DOWNLOAD_FILE(file.id), {headers: {Authorization: `Bearer ${token}`}, responseType: 'blob'});

            // create a blob url and trigger download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", file.name);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url); // clean up the object url
        }catch (error) {
            console.error('Download failed', error);
            toast.error('Error downloading file', error.message);
        }
    }

    //Closes the delete confirmation modal
    const closeDeleteConfirmation = () => {
        setDeleteConfirmation({
            isOpen: false,
            fileId: null
        })
    }

    //Opens the delete confirmation modal
    const openDeleteConfirmation = (fileId) => {
        setDeleteConfirmation({
            isOpen: true,
            fileId
        })
    }

    //opens the share link modal
    const openShareModal = (fileId) => {
        const link = `${window.location.origin}/file/${fileId}`;
        setShareModal({
            isOpen: true,
            fileId,
            link
        });
    }

    //close the share link modal
    const closeShareModal = () => {
        setShareModal({
            isOpen: false,
            fileId: null,
            link: ""
        });
    }

    //Delete a file after confirmation
    const handleDelete = async () => {
        const fileId = deleteConfirmation.fileId;
        if (!fileId) return;

        try {
            const token = await getToken();
            const response = await apiClient.delete(apiEndpoints.DELETE_FILE(fileId), {headers: {Authorization: `Bearer ${token}`}});
            if (response.status === 204) {
                setFiles(files.filter((file) => file.id !== fileId));
                closeDeleteConfirmation();
            } else {
                toast.error('Error deleting file');
            }
        }catch (error) {
            console.error('Error deleting file', error);
            toast.error('Error deleting file', error.message);
        }
    }

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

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

    return (
        <DashboardLayout activeMenu="My Files">
            <div className="mx-auto max-w-[1440px]">
                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-600">Your workspace</p>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">My files<span className="ml-3 align-middle text-lg font-medium text-slate-400">{files.length}</span></h1>
                        <p className="mt-2 text-sm text-slate-500">A calm, organized home for everything you keep in CloudShare.</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="mr-auto text-xs font-medium text-slate-400 sm:mr-2">VIEW AS</span>
                        <div className="flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label="File view options">
                        <button
                            type="button"
                            onClick={() => setViewMode("list")}
                            aria-label="List view"
                            aria-pressed={viewMode === "list"}
                            className={`soft-button rounded-xl p-2.5 ${viewMode === 'list' ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20': 'text-slate-400 hover:bg-violet-50 hover:text-violet-700'}`}>
                            <List size={18} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("grid")}
                            aria-label="Grid view"
                            aria-pressed={viewMode === "grid"}
                            className={`soft-button rounded-xl p-2.5 ${viewMode === 'grid' ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20': 'text-slate-400 hover:bg-violet-50 hover:text-violet-700'}`}>
                            <Grid size={18} />
                        </button>
                        </div>
                    </div>
                </div>

                {files.length === 0 ? (
                    <div className="surface-card flex min-h-[420px] flex-col items-center justify-center px-6 py-14 text-center">
                        <div className="ambient-orb mb-6 grid h-20 w-20 place-items-center rounded-[28px] bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 shadow-inner">
                            <File size={34} />
                        </div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-600">A fresh start</p>
                        <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                            Your library is waiting
                        </h3>
                        <p className="mb-7 mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Add your first file to bring your workspace to life. Your uploads will be ready to organize, download, and share securely.
                        </p>
                        <button
                            onClick={() => navigate('/upload')}
                            className="rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition-all hover:-translate-y-0.5 hover:bg-violet-700">
                            Upload your first file
                        </button>
                    </div>
                ): viewMode === "grid" ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {files.map((file) => (
                            <FileCard
                                key={file.id}
                                file={file}
                                onDelete={openDeleteConfirmation}
                                onTogglePublic={togglePublic}
                                onDownload={handleDownload}
                                onShareLink={openShareModal}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="surface-card overflow-hidden">
                        <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="border-b border-slate-100 bg-slate-50/70">
                            <tr>
                                <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Name</th>
                                <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Size</th>
                                <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Uploaded</th>
                                <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Sharing</th>
                                <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {files.map((file) => (
                                    <FileListRow
                                        key={file.id}
                                        file={file}
                                        onDownload={handleDownload}
                                        onDelete={openDeleteConfirmation}
                                        onTogglePublic={togglePublic}
                                        onShareLink={openShareModal}
                                        getFileIcon={getFileIcon}
                                    />
                                ))}
                            </tbody>
                        </table>
                        </div>
                    </div>
                )}
                {/* Delete confiramtion dialog*/}
                <ConfirmationDialog
                    isOpen={deleteConfirmation.isOpen}
                    onClose={closeDeleteConfirmation}
                    title="Delete File"
                    message="Are you sure want to delete this file? This action cannot be undone."
                    confirmText="Delete"
                    cancelText="Cancel"
                    onConfirm={handleDelete}
                    confirmButtonClass="bg-red-600 hover:bg-red-700"
                />

                {/* Share link modal */}
                <LinkShareModal
                    isOpen={shareModal.isOpen}
                    onClose={closeShareModal}
                    link={shareModal.link}
                    title="Share File"
                />
            </div>
        </DashboardLayout>
    )
}

export default MyFiles;
