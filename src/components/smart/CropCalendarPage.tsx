import React, { useMemo, useState } from 'react';
import { Bell, Calendar, CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CropTaskType } from '../../types/calculator';
import { formatDateDisplay, getTodayISO } from '../../utils/format';

interface CropTemplate {
  crop: string;
  stages: Array<{ dayOffset: number; type: CropTaskType; title: string }>;
}

const CROP_TEMPLATES: CropTemplate[] = [
  {
    crop: 'Paddy (Short 115 Days)',
    stages: [
      { dayOffset: 0, type: 'sowing', title: 'Nursery sowing / Seed treatment with Pseudomonas' },
      { dayOffset: 22, type: 'fertilizer', title: 'Transplanting & Basal DAP + Potash application' },
      { dayOffset: 38, type: 'fertilizer', title: '1st Top Dressing (Neem Urea) + Cono-weeding' },
      { dayOffset: 55, type: 'pest', title: 'Stem Borer & Leaf Folder inspection (Pheromone traps)' },
      { dayOffset: 65, type: 'irrigation', title: 'Panicle initiation critical moisture check (5 cm)' },
      { dayOffset: 112, type: 'harvest', title: 'Drain field 10 days before harvest & harvest paddy' },
    ],
  },
  {
    crop: 'Groundnut (105 Days)',
    stages: [
      { dayOffset: 0, type: 'sowing', title: 'Sowing TMV-7 / VRI-8 with Trichoderma seed coat' },
      { dayOffset: 20, type: 'irrigation', title: 'Flowering initiation weeding & light irrigation' },
      { dayOffset: 42, type: 'fertilizer', title: 'Gypsum application (200 kg/ac) & earthing up' },
      { dayOffset: 55, type: 'pest', title: 'Tikka leaf spot inspection' },
      { dayOffset: 105, type: 'harvest', title: 'Pod maturity test (black inner shell) & harvest' },
    ],
  },
  {
    crop: 'Maize (105 Days)',
    stages: [
      { dayOffset: 0, type: 'sowing', title: 'Ridge sowing + Basal NPK application' },
      { dayOffset: 20, type: 'pest', title: 'Whorl check for Fall Armyworm + Neem spray' },
      { dayOffset: 30, type: 'fertilizer', title: 'Knee-high Urea top dressing' },
      { dayOffset: 55, type: 'irrigation', title: 'Tasseling & Silking critical irrigation' },
      { dayOffset: 105, type: 'harvest', title: 'Dry husk harvest & cob drying' },
    ],
  },
];

function addDays(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

export const CropCalendarPage: React.FC = () => {
  const {
    cropCalendarTasks,
    addCropCalendarTask,
    addCropCalendarBatch,
    toggleCropCalendarTask,
    deleteCropCalendarTask,
    showToast,
  } = useApp();

  const [selectedTemplate, setSelectedTemplate] = useState(CROP_TEMPLATES[0].crop);
  const [sowingDate, setSowingDate] = useState(getTodayISO());
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  // Custom reminder form
  const [customCrop, setCustomCrop] = useState('Paddy');
  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<CropTaskType>('irrigation');
  const [customDueDate, setCustomDueDate] = useState(getTodayISO());

  const today = getTodayISO();

  const handleGenerateSchedule = () => {
    const tpl = CROP_TEMPLATES.find((t) => t.crop === selectedTemplate);
    if (!tpl) return;
    addCropCalendarBatch(
      tpl.stages.map((st) => ({
        cropName: tpl.crop,
        taskTitle: st.title,
        taskType: st.type,
        dueDate: addDays(sowingDate, st.dayOffset),
        completed: false,
        reminderEnabled: true,
      }))
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) {
      showToast('Enter reminder task description', 'error');
      return;
    }
    addCropCalendarTask({
      cropName: customCrop.trim() || 'Farm Crop',
      taskTitle: customTitle.trim(),
      taskType: customType,
      dueDate: customDueDate,
      completed: false,
      reminderEnabled: true,
    });
    setCustomTitle('');
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications not supported on this device', 'info');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      const pendingToday = cropCalendarTasks.filter(
        (t) => !t.completed && t.dueDate <= today
      );
      new Notification('Farmer Calculator — Crop Reminders Active', {
        body:
          pendingToday.length > 0
            ? `You have ${pendingToday.length} due farm task(s) scheduled today.`
            : 'Crop calendar alerts are enabled for sowing, fertilizer & harvest.',
      });
      showToast('Crop reminder notifications enabled');
    } else {
      showToast('Notification permission was declined', 'info');
    }
  };

  const pendingTasks = useMemo(
    () => cropCalendarTasks.filter((t) => !t.completed),
    [cropCalendarTasks]
  );

  return (
    <div className="space-y-5">
      {/* Schedule Generator + Notification Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#15803D]" />
              <span>Auto-Generate Season Crop Calendar</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Creates sowing, fertilizer, irrigation, pest watch, and harvest reminders from sowing date.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleEnableNotifications()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold shrink-0"
          >
            <Bell className="w-4 h-4" />
            <span>
              {notifStatus === 'granted' ? 'Alerts Enabled' : 'Enable Reminder Alerts'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
              Crop Schedule Template
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm font-semibold"
            >
              {CROP_TEMPLATES.map((t) => (
                <option key={t.crop} value={t.crop}>
                  {t.crop}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
              Sowing / Transplanting Date
            </label>
            <input
              type="date"
              value={sowingDate}
              onChange={(e) => setSowingDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleGenerateSchedule}
            className="py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold"
          >
            + Create Crop Schedule
          </button>
        </div>
      </div>

      {/* Add Custom Reminder + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form
          onSubmit={handleAddCustom}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3 h-fit"
        >
          <h3 className="text-base font-bold text-gray-900 dark:text-white">
            Add Custom Reminder
          </h3>
          <input
            type="text"
            placeholder="Crop Name"
            value={customCrop}
            onChange={(e) => setCustomCrop(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Task (e.g., Top-dress 1 bag Urea)"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
          />
          <select
            value={customType}
            onChange={(e) => setCustomType(e.target.value as CropTaskType)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
          >
            <option value="sowing">Sowing</option>
            <option value="irrigation">Irrigation</option>
            <option value="fertilizer">Fertilizer</option>
            <option value="pest">Pest / Spray Watch</option>
            <option value="harvest">Harvest</option>
          </select>
          <input
            type="date"
            value={customDueDate}
            onChange={(e) => setCustomDueDate(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task Reminder</span>
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Scheduled Farm Tasks ({pendingTasks.length} pending / {cropCalendarTasks.length} total)
            </h3>
          </div>

          {cropCalendarTasks.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center">
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                No crop reminders scheduled yet
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Pick a crop template above to automatically generate your season timeline.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cropCalendarTasks.map((task) => {
                const isDueSoon = !task.completed && task.dueDate <= today;
                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                      task.completed
                        ? 'bg-gray-50 dark:bg-gray-900/50 border-gray-200/60 dark:border-gray-800 opacity-70'
                        : isDueSoon
                          ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                          : 'bg-white dark:bg-gray-900 border-gray-200/80 dark:border-gray-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCropCalendarTask(task.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 uppercase">
                            {task.taskType}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">
                            {task.cropName}
                          </span>
                          {isDueSoon && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                              Due / Action Needed
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm font-bold mt-1 ${
                            task.completed
                              ? 'line-through text-gray-500'
                              : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          {task.taskTitle}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                        {formatDateDisplay(task.dueDate)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteCropCalendarTask(task.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
