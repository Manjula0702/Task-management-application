import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { taskService } from '../services/taskService';
import { getErrorMessage } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

export const TaskContext = createContext(null);

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
  dueToday: 0,
  completionPercentage: 0,
  byPriority: { High: 0, Medium: 0, Low: 0 },
  byCategory: [],
  recentTasks: [],
  upcomingTasks: [],
};

export const TaskProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const { toast } = useToast();

  const [allTasks, setAllTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [error, setError] = useState(null);

  // Track recent local mutations to avoid duplicate toast spam on echo events
  const localMutationIds = useRef(new Set());

  const markLocalMutation = (key) => {
    localMutationIds.current.add(key);
    setTimeout(() => localMutationIds.current.delete(key), 2500);
  };

  const fetchTasks = useCallback(
    async (params = {}) => {
      if (!isAuthenticated) return [];
      setLoadingTasks(true);
      setError(null);
      try {
        const data = await taskService.getTasks(params);
        if (Object.keys(params).length === 0) {
          setAllTasks(data.tasks || []);
        }
        return data.tasks || [];
      } catch (err) {
        const msg = getErrorMessage(err, 'Failed to load tasks.');
        setError(msg);
        toast.error(msg);
        return [];
      } finally {
        setLoadingTasks(false);
      }
    },
    [isAuthenticated] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return null;
    setLoadingStats(true);
    try {
      const data = await taskService.getDashboardStats();
      setStats(data.stats || EMPTY_STATS);
      return data.stats;
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load dashboard statistics.');
      setError(msg);
      return null;
    } finally {
      setLoadingStats(false);
    }
  }, [isAuthenticated]);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    await Promise.all([fetchTasks(), fetchStats()]);
  }, [isAuthenticated, fetchTasks, fetchStats]);

  // Initial fetch & Socket.IO real-time synchronization
  useEffect(() => {
    if (!isAuthenticated || !token) {
      setAllTasks([]);
      setStats(EMPTY_STATS);
      setSocketConnected(false);
      disconnectSocket();
      return undefined;
    }

    refreshAll();

    const socket = connectSocket(token);
    if (!socket) return undefined;

    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);
    const handleConnectError = () => setSocketConnected(false);

    const handleTaskCreated = (newTask) => {
      setAllTasks((prev) => {
        if (prev.some((t) => t._id === newTask._id)) {
          return prev.map((t) => (t._id === newTask._id ? newTask : t));
        }
        return [newTask, ...prev];
      });
      if (!localMutationIds.current.has(`create:${newTask._id}`)) {
        toast.info(`New task synced: "${newTask.title}"`, 'Real-Time Update');
      }
    };

    const handleTaskUpdated = (updatedTask) => {
      setAllTasks((prev) => {
        const exists = prev.some((t) => t._id === updatedTask._id);
        if (!exists) return [updatedTask, ...prev];
        return prev.map((t) => (t._id === updatedTask._id ? updatedTask : t));
      });
    };

    const handleTaskDeleted = ({ id }) => {
      setAllTasks((prev) => prev.filter((t) => t._id !== id));
    };

    const handleStatsUpdated = (nextStats) => {
      if (nextStats) {
        setStats(nextStats);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('task:created', handleTaskCreated);
    socket.on('task:updated', handleTaskUpdated);
    socket.on('task:deleted', handleTaskDeleted);
    socket.on('stats:updated', handleStatsUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('task:created', handleTaskCreated);
      socket.off('task:updated', handleTaskUpdated);
      socket.off('task:deleted', handleTaskDeleted);
      socket.off('stats:updated', handleStatsUpdated);
      disconnectSocket();
      setSocketConnected(false);
    };
  }, [isAuthenticated, token]); // eslint-disable-line react-hooks/exhaustive-deps

  const createTask = useCallback(
    async (payload) => {
      const data = await taskService.createTask(payload);
      const created = data.task;
      markLocalMutation(`create:${created._id}`);
      setAllTasks((prev) => {
        if (prev.some((t) => t._id === created._id)) return prev;
        return [created, ...prev];
      });
      await fetchStats();
      toast.success(`"${created.title}" has been added to your tasks.`, 'Task Created');
      return created;
    },
    [fetchStats, toast]
  );

  const updateTask = useCallback(
    async (id, payload, { silent = false } = {}) => {
      const data = await taskService.updateTask(id, payload);
      const updated = data.task;
      markLocalMutation(`update:${updated._id}`);
      setAllTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      await fetchStats();
      if (!silent) {
        toast.success(`"${updated.title}" has been updated.`, 'Task Updated');
      }
      return updated;
    },
    [fetchStats, toast]
  );

  const deleteTask = useCallback(
    async (id, title = 'Task') => {
      markLocalMutation(`delete:${id}`);
      await taskService.deleteTask(id);
      setAllTasks((prev) => prev.filter((t) => t._id !== id));
      await fetchStats();
      toast.success(`"${title}" has been deleted.`, 'Task Deleted');
    },
    [fetchStats, toast]
  );

  const value = {
    allTasks,
    stats,
    loadingTasks,
    loadingStats,
    socketConnected,
    error,
    fetchTasks,
    fetchStats,
    refreshAll,
    createTask,
    updateTask,
    deleteTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
