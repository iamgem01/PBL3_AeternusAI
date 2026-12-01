import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search, Sparkles, Clock, BookOpen } from "@/components/icons";
import { TemplateManager } from '@/data/template';
import type { Template, TemplateCategory } from '@/data/template/type';
import { TemplateCard } from '@/components/template/TemplateCard';
import { createNote } from '@/services/noteService';
import { getCurrentUser } from '@/utils/authUtils';

export default function TemplatePage() {
    const navigate = useNavigate();
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'all'>('all');
    const [isCreating, setIsCreating] = useState(false);

    const currentUser = getCurrentUser();
    const templateGroups = TemplateManager.getTemplateGroups();

    // Get templates based on filters
    const displayTemplates = useMemo(() => {
        let templates: Template[] = TemplateManager.getAllTemplates();

        if (selectedCategory !== 'all') {
            templates = templates.filter(t => t.category === selectedCategory);
        }

        // Filter by search
        if (searchQuery.trim()) {
            templates = TemplateManager.searchTemplates(searchQuery);
        }

        return templates;
    }, [selectedCategory, searchQuery]);

    // Get recent templates for this user
    const recentTemplates = useMemo(() => {
        return currentUser ? TemplateManager.getRecentTemplates(currentUser.id, 4) : [];
    }, [currentUser]);

    const handleCreateFromTemplate = async () => {
        if (!selectedTemplate || !currentUser) return;

        setIsCreating(true);
        try {
            const noteData = TemplateManager.createNoteFromTemplate(selectedTemplate, currentUser.id);
            const newNote = await createNote(noteData);

            TemplateManager.saveToRecent(currentUser.id, selectedTemplate.id);

            navigate(`/notes/${newNote.id}`);
        } catch (error: any) {
            console.error('Error creating note from template:', error);
            alert(`Failed to create document: ${error.message}`);
        } finally {
            setIsCreating(false);
        }
    };

    const handleClose = () => {
        navigate(-1); // Go back to previous page
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-200/60 backdrop-blur-sm transition-opacity"
                onClick={handleClose}
            />

            <div
                className="bg-white/90 backdrop-blur-2xl border border-white/50 rounded-[2.5rem] w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl shadow-slate-200/50 relative z-10 overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-black/5"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - Fixed */}
                <header className="flex items-center justify-between px-8 py-6 border-b border-black/5 bg-white/50 backdrop-blur-xl sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        {/* New Logo Icon Style */}
                        <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center border border-black/5">
                            <BookOpen size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Template Gallery</h1>
                            <p className="text-sm text-slate-500 font-medium">Jump start your workflow</p>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className="p-2.5 hover:bg-black/5 rounded-xl transition-colors text-slate-400 hover:text-slate-800"
                        title="Close"
                    >
                        <X size={24} />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto bg-slate-50/30 scrollbar-hide">
                    <div className="px-8 py-8 max-w-7xl mx-auto space-y-10">

                        {/* Search & Filters */}
                        <div className="space-y-6">
                            <div className="relative max-w-2xl mx-auto group">
                                <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search templates by name, tag, or description..."
                                    className="w-full pl-14 pr-6 py-4 border border-black/5 rounded-2xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-base placeholder:text-slate-400"
                                    autoFocus
                                />
                            </div>

                            {/* Category Pills */}
                            <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide justify-start md:justify-center">
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap border ${
                                        selectedCategory === 'all'
                                            ? 'bg-slate-800 text-white border-slate-800 shadow-lg shadow-slate-800/20'
                                            : 'bg-white border-black/5 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                    }`}
                                >
                                    All Categories
                                </button>
                                {templateGroups.map((group) => (
                                    <button
                                        key={group.category}
                                        onClick={() => setSelectedCategory(group.category)}
                                        className={`px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap border flex items-center gap-2 ${
                                            selectedCategory === group.category
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                                                : 'bg-white border-black/5 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                        }`}
                                    >
                                        <span>{group.icon}</span>
                                        {group.displayName}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Recent Templates Section */}
                        {!searchQuery && selectedCategory === 'all' && recentTemplates.length > 0 && (
                            <section className="bg-white/40 rounded-[2rem] p-6 border border-white/60">
                                <div className="flex items-center gap-3 mb-6 px-2">
                                    <div className="p-2 bg-orange-100/50 rounded-xl">
                                        <Clock size={18} className="text-orange-600" />
                                    </div>
                                    <h2 className="text-lg font-bold text-slate-800">Recently Used</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                                    {recentTemplates.map((template) => (
                                        <TemplateCard
                                            key={template.id}
                                            template={template}
                                            selected={selectedTemplate?.id === template.id}
                                            onSelect={setSelectedTemplate}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Main Templates Grid */}
                        <section>
                            <div className="flex items-center justify-between mb-6 px-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100/50 rounded-xl">
                                        <BookOpen size={18} className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-800">
                                        {selectedCategory !== 'all'
                                            ? `${templateGroups.find(g => g.category === selectedCategory)?.displayName} Templates`
                                            : 'All Templates'}
                                    </h2>
                                </div>
                                <span className="text-xs font-bold px-3 py-1.5 bg-slate-100 rounded-full text-slate-500 uppercase tracking-wide">
                  {displayTemplates.length} results
                </span>
                            </div>

                            {displayTemplates.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-center bg-white/40 rounded-[2.5rem] border border-dashed border-slate-200">
                                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mb-6">
                                        <Search size={32} className="text-slate-300" />
                                    </div>
                                    <p className="text-xl font-bold text-slate-800 mb-2">No templates found</p>
                                    <p className="text-base text-slate-500">
                                        Try adjusting your search or category filters
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-8">
                                    {displayTemplates.map((template) => (
                                        <TemplateCard
                                            key={template.id}
                                            template={template}
                                            selected={selectedTemplate?.id === template.id}
                                            onSelect={setSelectedTemplate}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </main>

                {/* Footer - Fixed at bottom */}
                <div className="px-8 py-6 border-t border-black/5 bg-white/80 backdrop-blur-xl flex items-center justify-between flex-shrink-0 z-20">
                    <div className="text-sm text-slate-500">
                        {selectedTemplate ? (
                            <span className="flex items-center gap-3 animate-in slide-in-from-left-2 fade-in">
                Selected:
                <span className="font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm border border-slate-200">
                  <span className="text-lg leading-none">{selectedTemplate.icon}</span>
                    {selectedTemplate.name}
                </span>
              </span>
                        ) : (
                            <span>Select a template to start</span>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleClose}
                            className="px-6 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors font-semibold text-sm text-slate-600 hover:text-slate-900"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreateFromTemplate}
                            disabled={!selectedTemplate || isCreating}
                            className={`px-8 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg flex items-center gap-2 ${
                                selectedTemplate && !isCreating
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/30 hover:-translate-y-0.5'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                            }`}
                        >
                            {isCreating ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Creating...</span>
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    <span>Create Document</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}