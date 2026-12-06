import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Plus,
  Check,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { CalendarTask, LanguageCode, TaskCategory } from '../types';

interface FarmingCalendarProps {
  language: LanguageCode;
  tasks: CalendarTask[];
  onCreateTask: (task: Omit<CalendarTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateTask: (
    taskId: string,
    updates: Partial<Pick<CalendarTask, 'title' | 'taskDate' | 'category' | 'description' | 'completed'>>
  ) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

const CATEGORIES: { value: TaskCategory; label: string }[] = [
  { value: 'irrigation', label: 'Irrigation' },
  { value: 'fertilizing', label: 'Fertilizing' },
  { value: 'scouting', label: 'Field Scouting' },
  { value: 'soil_care', label: 'Soil Care' },
  { value: 'harvest', label: 'Harvest' },
  { value: 'general', label: 'General' },
];

export function FarmingCalendar({
  language,
  tasks,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: FarmingCalendarProps) {
  const t = TRANSLATIONS[language];
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [taskDate, setTaskDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState<TaskCategory>('scouting');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setTaskDate(new Date().toISOString().slice(0, 10));
    setCategory('scouting');
    setDescription('');
    setShowForm(false);
    setError(null);
  };

  const handleStartEdit = (task: CalendarTask) => {
    setEditingId(task.id);
    setTitle(task.title);
    setTaskDate(task.taskDate);
    setCategory(task.category);
    setDescription(task.description);
    setShowForm(true);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !taskDate) {
      setError('Task title and scheduled date are required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await onUpdateTask(editingId, {
          title: title.trim(),
          taskDate,
          category,
          description: description.trim(),
        });
      } else {
        await onCreateTask({
          title: title.trim(),
          taskDate,
          category,
          description: description.trim(),
          completed: false,
        });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save calendar task.');
    } finally {
      setSaving(false);
    }
  };

  const upcomingTasks = tasks.filter((item) => !item.completed);
  const completedTasks = tasks.filter((item) => item.completed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#26392E]">
            {t.calendar.title}
          </h1>
          <p className="text-sm text-[#34483B]/80 mt-1">{t.calendar.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 min-h-[44px] rounded-xl bg-[#BD7052] hover:bg-[#A85F43] text-white text-sm font-medium px-4 py-2.5 transition-colors self-start whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? t.calendar.cancel : t.calendar.addTaskBtn}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#34483B]/15 rounded-2xl p-6 space-y-4"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-[#F1DED1]/75 border border-[#BD7052]/35 px-3.5 py-2.5 text-xs text-[#26392E]">
              <AlertCircle className="w-4 h-4 text-[#A85F43] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="task-title">
                {t.calendar.titleLabel}
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                placeholder="Inspect lower potato leaves"
                className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="task-date">
                {t.calendar.dateLabel}
              </label>
              <input
                id="task-date"
                type="date"
                value={taskDate}
                onChange={(e) => setTaskDate(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="task-category">
                {t.calendar.categoryLabel}
              </label>
              <select
                id="task-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full min-h-[42px] rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#34483B] mb-1.5" htmlFor="task-desc">
              {t.calendar.descLabel}
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              placeholder="Block B drip irrigation check and morning foliage inspection..."
              className="w-full rounded-xl border border-[#34483B]/20 bg-[#FAF7F1]/55 px-3.5 py-2.5 text-sm text-[#26392E] focus:outline-none focus:ring-2 focus:ring-[#BD7052]/35"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-[42px] rounded-xl bg-[#34483B] hover:bg-[#26392E] text-[#FAF7F1] text-sm font-medium px-5 py-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{t.calendar.saveTask}</span>
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[42px] rounded-xl border border-[#34483B]/20 text-sm text-[#34483B] px-4 py-2 cursor-pointer"
            >
              {t.calendar.cancel}
            </button>
          </div>
        </form>
      )}

      {tasks.length === 0 ? (
        <div className="bg-white border border-[#34483B]/10 rounded-2xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E5EBDF] text-[#34483B] flex items-center justify-center mx-auto mb-3">
            <CalendarDays className="w-6 h-6" />
          </div>
          <p className="text-sm text-[#34483B]/75">{t.calendar.empty}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming */}
          <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#26392E] mb-4">
              {t.calendar.upcomingTitle} ({upcomingTasks.length})
            </h2>
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-[#34483B]/65 py-4">No pending tasks.</p>
            ) : (
              <div className="divide-y divide-[#34483B]/10">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => void onUpdateTask(task.id, { completed: true })}
                        aria-label={`Mark ${task.title} completed`}
                        className="mt-0.5 w-5 h-5 rounded-md border border-[#34483B]/35 hover:border-[#BD7052] flex items-center justify-center shrink-0 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#26392E]">{task.title}</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#34483B]/70 mt-0.5">
                          <span className="font-mono-tabular">{task.taskDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{task.category.replace('_', ' ')}</span>
                        </div>
                        {task.description && (
                          <p className="text-xs text-[#34483B]/80 mt-1.5 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(task)}
                        aria-label="Edit task"
                        className="p-2 text-[#34483B]/70 hover:text-[#26392E] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteTask(task.id)}
                        aria-label="Delete task"
                        className="p-2 text-[#A85F43]/80 hover:text-[#A85F43] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed */}
          <div className="bg-white border border-[#34483B]/10 rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#26392E] mb-4">
              {t.calendar.completedTitle} ({completedTasks.length})
            </h2>
            {completedTasks.length === 0 ? (
              <p className="text-xs text-[#34483B]/65 py-4">No completed tasks yet.</p>
            ) : (
              <div className="divide-y divide-[#34483B]/10">
                {completedTasks.map((task) => (
                  <div key={task.id} className="py-3.5 flex items-start justify-between gap-3 opacity-80">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => void onUpdateTask(task.id, { completed: false })}
                        aria-label={`Mark ${task.title} incomplete`}
                        className="mt-0.5 w-5 h-5 rounded-md bg-[#34483B] text-[#FAF7F1] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#26392E] line-through">{task.title}</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#34483B]/70 mt-0.5">
                          <span className="font-mono-tabular">{task.taskDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{task.category.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void onDeleteTask(task.id)}
                      aria-label="Delete task"
                      className="p-2 text-[#A85F43]/80 hover:text-[#A85F43] shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
