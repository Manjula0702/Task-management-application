import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import TaskModal from '../components/TaskModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../services/api';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { createTask, updateTask, deleteTask } = useTasks();
  const { toast } = useToast();

  const openCreateModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleTaskSubmit = async (payload) => {
    if (editingTask) {
      await updateTask(editingTask._id, payload);
    } else {
      await createTask(payload);
    }
  };

  const requestDeleteTask = (task) => {
    setDeletingTask(task);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleteLoading(true);
    try {
      await deleteTask(deletingTask._id, deletingTask.title);
      setDeletingTask(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onNewTaskClick={openCreateModal}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet
            context={{
              openCreateModal,
              openEditModal,
              requestDeleteTask,
            }}
          />
        </main>
      </div>

      {/* Reusable Task Create / Edit Modal */}
      <TaskModal
        isOpen={taskModalOpen}
        task={editingTask}
        onClose={closeTaskModal}
        onSubmit={handleTaskSubmit}
      />

      {/* Reusable Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        title="Delete Task"
        message={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleteLoading && setDeletingTask(null)}
      />
    </div>
  );
};

export default DashboardLayout;
