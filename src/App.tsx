import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Trash2, Tag, X, FileText, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = "mymemo.notes";

const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "디자인 시안 작업 시 폰트 크기와 컬러 팔레트를 준수해주세요. 특히 여백 시스템(8px grid) 확인이 필요합니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 심리학적 디자인\n3. 실용주의 프로그래머",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "로컬 스토리지 기반의 가벼운 메모장 서비스를 기획 중입니다. 오프라인에서도 동작하는 PWA 형태를 고려하고 있습니다.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_NOTES;
      }
    }
    return INITIAL_NOTES;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  // Extract all unique tags
  const tagsWithCount = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  // Filter notes
  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  const handleAddNote = () => {
    if (!title.trim() && !body.trim()) return;

    const newNote: Note = {
      id: Date.now(),
      title: title.trim(),
      body: body.trim(),
      tags: tagsInput.split(',').map(s => s.trim()).filter(s => s !== ""),
      updatedAt: new Date().toISOString()
    };

    setNotes([newNote, ...notes]);
    closeModal();
  };

  const handleDeleteNote = (id: number) => {
    if (window.confirm("메모를 삭제하시겠습니까?")) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTitle("");
    setBody("");
    setTagsInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 bg-white flex items-center px-6 shrink-0 z-10">
        <div className="flex items-center gap-2 mr-12">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            M
          </div>
          <h1 className="text-xl font-bold tracking-tight text-indigo-950">MyMemo</h1>
        </div>

        <div className="flex-1 max-w-xl relative mx-8">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            id="search-input"
            placeholder="제목, 본문, 태그 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 rounded-full py-2 pl-10 pr-4 text-sm transition-all outline-none border border-slate-100"
          />
        </div>

        <button
          id="new-note-btn"
          onClick={() => setIsModalOpen(true)}
          className="ml-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all font-semibold shadow-sm shadow-indigo-100 text-sm active:scale-95"
        >
          <Plus size={18} />
          <span>새 메모</span>
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-slate-200 bg-white overflow-y-auto p-5 flex flex-col gap-8 shrink-0">
          <div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4 px-1">Navigation</h3>
            <div className="space-y-1">
              <button
                id="all-notes-btn"
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all ${
                  selectedTag === null 
                    ? "bg-indigo-50 text-indigo-700 font-semibold" 
                    : "text-slate-500 hover:bg-slate-50 font-medium"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText size={18} />
                  <span>전체 메모</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  selectedTag === null ? "bg-indigo-100" : "bg-slate-100"
                }`}>
                  {notes.length}
                </span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-4 px-1">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {tagsWithCount.map(([tag, count]) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${
                    selectedTag === tag 
                      ? "bg-indigo-600 text-white border-indigo-600 font-bold shadow-sm" 
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200"
                  }`}
                >
                  {tag} ({count})
                </button>
              ))}
              {tagsWithCount.length === 0 && (
                <p className="px-1 text-xs text-slate-400 italic">사용 중인 태그 없음</p>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-y-auto bg-slate-50/50">
          <div className="max-w-6xl mx-auto">
            <header className="mb-8 flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                  {selectedTag ? `#${selectedTag}` : "전체 메모"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{filteredNotes.length}개의 메모</p>
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group relative bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-default flex flex-col"
                  >
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="opacity-0 group-hover:opacity-100 absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>

                    <h3 className="font-bold text-lg text-slate-800 mb-2 pr-8 line-clamp-1">
                      {note.title || "제목 없음"}
                    </h3>

                    <p className="text-slate-500 text-sm leading-relaxed whitespace-pre-wrap line-clamp-3 mb-4 flex-1">
                      {note.body}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {note.tags.map(tag => (
                        <span key={tag} className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredNotes.length === 0 && (
              <div className="flex flex-col items-center justify-center py-32 text-slate-400">
                <FileText size={48} className="mb-4 opacity-10" />
                <p className="text-lg font-bold text-slate-300">메모가 없습니다</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-[480px] bg-white rounded-[24px] shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-800">새 메모 작성</h3>
                <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-5 flex-1">
                <div className="space-y-1.5">
                  <label htmlFor="note-title" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">제목</label>
                  <input
                    id="note-title"
                    type="text"
                    placeholder="메모의 제목을 입력하세요"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none border transition-shadow text-slate-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="note-body" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">본문 내용</label>
                  <textarea
                    id="note-body"
                    placeholder="생각을 적어보세요..."
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none border resize-none transition-shadow text-slate-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="note-tags" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">태그 (쉼표로 구분)</label>
                  <input
                    id="note-tags"
                    type="text"
                    placeholder="예: 디자인, 업무"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none border transition-shadow text-slate-600"
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button
                  onClick={closeModal}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  취소
                </button>
                <button
                  id="save-note-btn"
                  onClick={handleAddNote}
                  className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                >
                  메모 저장
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

