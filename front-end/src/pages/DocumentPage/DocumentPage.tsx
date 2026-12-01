import LoadingScreen from "@/components/ui/LoadingScreen";

import { useDocumentState } from "./useDocumentState";
import { CollaborativeEditor } from "./CollaborativeEditor";
import Sidebar from "@/components/layout/sidebar/sidebar";
import { DeleteConfirmModal } from "./DocumentModals";
import { useCallback, useEffect, useState, useMemo } from "react";
import { shareNote, unshareNote, inviteUser } from "@/services/collabService";
import {
    Users,
    Loader2,
    Mail,
    X,
    UserPlus,
    Check,
    Star,
    Download,
    Trash2,
    ArrowLeft,
    MoreHorizontal,
    Maximize2,
    Minimize2,
    FileText,
} from "@/components/icons";

export default function DocumentPage() {
    const {
        note,
        isLoading,
        error,
        collapsed,
        setCollapsed,
        saveStatus,
        markUnsaved,
        isDeleting,
        isExporting,
        showDeleteConfirm,
        setShowDeleteConfirm,
        isImportantLoading,
        handleUpdateNote,
        handleMoveToTrash,
        handleToggleImportant,
        handleExportPdf,
        getInitialContent,
        noteId,
    } = useDocumentState();

    const [isShared, setIsShared] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [isInviting, setIsInviting] = useState(false);
    const [inviteSuccess, setInviteSuccess] = useState(false);

    useEffect(() => {
        const closeActions = (event: PointerEvent) => {
            if (!(event.target instanceof Element) || !event.target.closest(".document-actions")) {
                document.querySelector(".document-actions[open]")?.removeAttribute("open");
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") document.querySelector(".document-actions[open]")?.removeAttribute("open");
        };
        document.addEventListener("pointerdown", closeActions);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("pointerdown", closeActions);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // FIXED: Stabilize sharing status detection
    useEffect(() => {
        if (note?.shares && Array.isArray(note.shares)) {
            const newIsShared = (note.shares?.length ?? 0) > 0;
            console.log(" Sharing status update:", {
                previous: isShared,
                new: newIsShared,
                sharesCount: note.shares?.length,
            });

            // Only update if actually changed to avoid unnecessary re-renders
            if (isShared !== newIsShared) {
                setIsShared(newIsShared);
            }
        }
    }, [note?.shares]);
    const initialContent = useMemo(() => {
        return getInitialContent();
    }, [getInitialContent]);

    const handleShareToggle = useCallback(async () => {
        if (!note?.id) return;
        setIsSharing(true);
        try {
            if (isShared) {
                // Unshare: remove all shares
                await unshareNote(note.id);
                setIsShared(false);
                alert("✅ Document unshared successfully! All collaborators removed.");
            } else {
                const currentContent = note.content;
                console.log(
                    "💾 Content preservation check:",
                    currentContent?.substring(0, 100)
                );

                // Enable collaboration: Share with yourself to enable collaboration features
                // This saves the note to collab-service without auto-sharing to others
                const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
                const currentUserId = currentUser.id;

                if (!currentUserId) {
                    alert("❌ User not authenticated");
                    return;
                }

                // Share with only yourself - this enables collaboration and saves to teamspace
                await shareNote(note.id, [currentUserId]);
                setIsShared(true);
                alert(
                    "✅ Collaboration enabled! Use the Invite button to share with specific users."
                );
            }
        } catch (error: any) {
            alert(`Action failed: ${error.message}`);
        } finally {
            setIsSharing(false);
        }
    }, [note?.id, note?.content, isShared]);

    const handleInviteUser = useCallback(async () => {
        if (!inviteEmail.trim() || !note?.id) return;
        setIsInviting(true);
        setInviteSuccess(false);
        try {
            const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
            await inviteUser(note.id, currentUser.email, inviteEmail.trim());
            setInviteSuccess(true);
            setTimeout(() => {
                setShowInviteModal(false);
                setInviteEmail("");
                setInviteSuccess(false);
            }, 2000);
        } catch (error: any) {
            alert(`Failed: ${error.message}`);
        } finally {
            setIsInviting(false);
        }
    }, [inviteEmail, note?.id]);

    const handleContentChange = useCallback(
        (content: string) => {
            handleUpdateNote(content);
        },
        [handleUpdateNote]
    );

    if (isLoading) {
        return (
            <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-background">
                <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                <main
                    className={`transition-all duration-300 min-w-0 min-h-0 flex-1 flex items-center justify-center ${
                        collapsed ? "ml-0" : "ml-0 md:ml-[var(--sidebar-width)]"
                    }`}
                >
                    <LoadingScreen
                        variant="panel"
                        title="Opening your document"
                        description="Bringing your words back into focus."
                    />
                </main>
            </div>
        );
    }

    if (error || !note) {
        return (
            <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-background">
                <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
                <main
                    className={`transition-all duration-300 min-w-0 min-h-0 flex-1 flex items-center justify-center ${
                        collapsed ? "ml-0" : "ml-0 md:ml-[var(--sidebar-width)]"
                    }`}
                >
                    <div className="text-center text-red-500">
                        <p className="mb-4">⚠️ {error || "Note not found"}</p>
                        <button
                            aria-label="Back to notes"
                            onClick={() => window.history.back()}
                            className="px-4 py-2 bg-muted rounded-lg"
                        >
                            Go back
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-background">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <main
                className={`transition-all duration-300 min-w-0 min-h-0 flex-1 flex flex-col overflow-hidden ${
                    collapsed ? "ml-0" : "ml-0 md:ml-[var(--sidebar-width)]"
                }`}
            >
                <header aria-label="Document header" className={`relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card px-4 py-3 sm:px-6 ${collapsed ? "pl-16 sm:pl-20" : ""}`}>
                    <div className="flex min-w-0 flex-1 basis-56 items-center gap-3">
                        <button
                            aria-label="Back to notes"
                            onClick={() => window.history.back()}
                            className="flex-shrink-0 p-2 hover:bg-muted rounded-lg transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div className="min-w-0 flex-1">
                            <h1 title={note.title} className="truncate text-base font-medium tracking-tight text-slate-700 dark:text-slate-200 sm:text-lg">
                                {note.title}
                            </h1>
                            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                <FileText size={12} className="shrink-0" />
                                <span>Document</span>
                                <span aria-hidden="true">/</span>
                                <span role="status" className={saveStatus === "error" ? "text-red-600" : ""} title={`Last updated ${new Date(note.updatedAt).toLocaleString()}`}>
                                    {saveStatus === "saving" ? "Saving..." : saveStatus === "unsaved" ? "Unsaved changes" : saveStatus === "error" ? "Save failed" : "All changes saved"}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                        {!isShared ? (
                            <button
                                onClick={handleShareToggle}
                                aria-label="Enable Collaboration"
                                disabled={isSharing}
                                className="flex items-center gap-2 px-3 py-2 bg-[#7562bb] text-white rounded-xl hover:bg-[#6856ac] disabled:opacity-60 transition-colors"
                            >
                                {isSharing ? (
                                    <Loader2 className="animate-spin" size={16} />
                                ) : (
                                    <Users size={16} />
                                )}
                                <span className="text-sm font-medium">
                  Share
                </span>
                            </button>
                        ) : (
                            <>
                                {note.createdBy ===
                                    (JSON.parse(localStorage.getItem("user") || "{}").id ||
                                        "user_001") && (
                                        <button
                                            onClick={() => setShowInviteModal(true)}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                                        >
                                            <Mail size={16} />{" "}
                                            <span className="text-sm font-medium">Invite</span>
                                        </button>
                                    )}
                                <button
                                    onClick={handleShareToggle}
                                    disabled={isSharing}
                                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-muted"
                                >
                                    <X size={16} /> <span className="text-sm">Stop Sharing</span>
                                </button>
                            </>
                        )}

                        <button
                            type="button"
                            aria-label={collapsed ? "Restore note width" : "Expand note"}
                            title={collapsed ? "Restore note width" : "Expand note"}
                            aria-pressed={collapsed}
                            onClick={() => setCollapsed(!collapsed)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        >
                            {collapsed ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                        </button>
                        <details className="relative document-actions">
                            <summary aria-label="Document actions" title="Document actions" className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 [&::-webkit-details-marker]:hidden">
                                <MoreHorizontal size={20} />
                            </summary>
                            <div onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")} className="absolute right-0 top-full z-50 mt-2 flex w-52 flex-col gap-1 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">

                                <button
                                    aria-label={note.isImportant ? "Remove from important" : "Mark as important"}
                                    onClick={handleToggleImportant}
                                    disabled={isImportantLoading}
                                    className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all ${
                                        note.isImportant
                                            ? "bg-yellow-100 text-yellow-600"
                                            : "hover:bg-muted"
                                    }`}
                                >
                                    {isImportantLoading ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Star
                                            size={18}
                                            fill={note.isImportant ? "currentColor" : "none"}
                                        />
                                    )}
                                    {note.isImportant ? "Remove important" : "Mark as important"}
                                </button>

                                <button
                                    aria-label="Export as PDF"
                                    onClick={handleExportPdf}
                                    disabled={isExporting}
                                    className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted rounded-lg transition-all"
                                >
                                    {isExporting ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Download size={18} />
                                    )}
                                    Export as PDF
                                </button>

                                <button
                                    aria-label="Delete note"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    disabled={isDeleting}
                                    className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-red-50 dark:hover:bg-red-950 text-red-600 rounded-lg transition-all"
                                >
                                    {isDeleting ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Trash2 size={18} />
                                    )}
                                    Move to trash
                                </button>
                            </div>
                        </details>
                    </div>
                </header>

                <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
                    <CollaborativeEditor
                        key={noteId}
                        documentId={noteId || ""}
                        isShared={isShared}
                        initialContent={initialContent}
                        onContentChange={handleContentChange}
                        onDirty={markUnsaved}
                    />
                </div>

                <DeleteConfirmModal
                    isOpen={showDeleteConfirm}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={handleMoveToTrash}
                    isDeleting={isDeleting}
                    noteTitle={note.title}
                />

                {showInviteModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <UserPlus size={20} className="text-blue-500" /> Invite
                                    Collaborator
                                </h3>
                                <button
                                    onClick={() => setShowInviteModal(false)}
                                    className="p-2 hover:bg-muted rounded-lg"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            {inviteSuccess ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                        <Check size={32} className="text-green-600" />
                                    </div>
                                    <p className="text-green-600 font-medium">
                                        Invitation sent successfully!
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <input
                                        type="email"
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        placeholder="colleague@example.com"
                                        className="w-full px-4 py-2 border border-border rounded-lg bg-background"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleInviteUser}
                                            disabled={isInviting}
                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex justify-center gap-2"
                                        >
                                            {isInviting ? "Sending..." : "Send Invitation"}
                                        </button>
                                        <button
                                            onClick={() => setShowInviteModal(false)}
                                            className="px-4 py-2 border border-border rounded-lg hover:bg-muted"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
