import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Calendar,
  Users,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  Plane,
  Trophy,
  Flame,
  Clock,
  MapPin,
  Smartphone,
  Wallet,
  Lock,
  Unlock,
  Eye,
  KeyRound,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  UserPlus,
  ShieldCheck,
  Cloud,
  CloudOff,
  RefreshCw,
  Share2
} from 'lucide-react';

// ============================================================================
// 雲端同步服務初始化 (Vercel / GitHub 專用配置)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDlas4EIPfhb1dcr9Jh8Dajb2i5o3KSR5s",
  authDomain: "thurday-basketball-ac25b.firebaseapp.com",
  projectId: "thurday-basketball-ac25b",
  storageBucket: "thurday-basketball-ac25b.firebasestorage.app",
  messagingSenderId: "1011777090943",
  appId: "1:1011777090943:web:1039820bf60e8cc641d64a",
  measurementId: "G-1BRRM8S491"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ============================================================================
// 工具函式：日期處理與預設資料
// ============================================================================

/**
 * 取得下一個星期四的日期字串 (YYYY-MM-DD)
 * @param {string} [fromDateStr] 基準日期，若無則使用今天
 * @returns {string}
 */
function getNextThursday(fromDateStr) {
  const base = fromDateStr ? new Date(fromDateStr + 'T00:00:00') : new Date();
  const day = base.getDay(); // 0=日, 4=四
  let diff = (4 - day + 7) % 7;
  if (fromDateStr && diff === 0) {
    diff = 7; // 若基準日已經是星期四，跳到下個星期四
  }
  const target = new Date(base);
  target.setDate(base.getDate() + diff);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 格式化日期顯示 (例如：2026-12-17 -> 12月17日 (四))
 */
function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getMonth() + 1}月${d.getDate()}日 (${days[d.getDay()]})`;
}

// 預設常規波友名單
const DEFAULT_ROSTER = [
  { id: 'r1', name: '阿豪', position: 'PG' },
  { id: 'r2', name: 'Jason', position: 'SG' },
  { id: 'r3', name: '肥仔賢', position: 'C' },
  { id: 'r4', name: 'Ken', position: 'SF' },
  { id: 'r5', name: '阿明', position: 'PF' },
  { id: 'r6', name: 'Marcus', position: 'PG' },
  { id: 'r7', name: '大力', position: 'C' },
  { id: 'r8', name: 'Kelvin', position: 'SG' },
  { id: 'r9', name: '阿軒', position: 'SF' },
  { id: 'r10', name: 'Tom', position: 'PF' },
];

// 建立預設示範場次
function createInitialSessions() {
  const nextThu = getNextThursday();
  const prevThuDate = new Date(nextThu + 'T00:00:00');
  prevThuDate.setDate(prevThuDate.getDate() - 7);
  const prevThu = `${prevThuDate.getFullYear()}-${String(prevThuDate.getMonth() + 1).padStart(2, '0')}-${String(prevThuDate.getDate()).padStart(2, '0')}`;

  return [
    {
      id: 's_latest',
      date: nextThu,
      time: '20:00 - 22:00',
      venue: '修頓室內場館 (1號場)',
      courtFee: 296,
      extraCost: 40,
      paymentInfo: 'PayMe / FPS: 9123-4567 (阿豪)',
      splitMode: 'auto', // 'auto' | 'fixed'
      roundingMode: 'ceil_1', // 'ceil_1' | 'ceil_5' | 'exact'
      fixedAmount: 40,
      chargeBailers: true,
      participants: [
        { id: 'p1', name: '阿豪', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p2', name: 'Jason', status: 'in', paid: true, method: 'FPS', isGuest: false },
        { id: 'p3', name: '肥仔賢', status: 'in', paid: false, method: 'PayMe', isGuest: false },
        { id: 'p4', name: 'Ken', status: 'in', paid: true, method: 'Cash', isGuest: false },
        { id: 'p5', name: '阿明', status: 'bail', paid: false, method: 'PayMe', isGuest: false },
        { id: 'p6', name: 'Marcus', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p7', name: '大力', status: 'in', paid: false, method: 'FPS', isGuest: false },
        { id: 'p8', name: 'Kelvin', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p9', name: '阿軒', status: 'maybe', paid: false, method: 'PayMe', isGuest: false },
        { id: 'p10', name: 'Tom', status: 'out', paid: false, method: 'PayMe', isGuest: false },
      ]
    },
    {
      id: 's_prev',
      date: prevThu,
      time: '20:00 - 22:00',
      venue: '灣仔港灣道體育館',
      courtFee: 296,
      extraCost: 30,
      paymentInfo: 'PayMe / FPS: 9123-4567 (阿豪)',
      splitMode: 'auto',
      roundingMode: 'ceil_1',
      fixedAmount: 40,
      chargeBailers: true,
      participants: [
        { id: 'p11', name: '阿豪', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p12', name: 'Jason', status: 'in', paid: true, method: 'FPS', isGuest: false },
        { id: 'p13', name: '肥仔賢', status: 'bail', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p14', name: 'Ken', status: 'in', paid: true, method: 'Cash', isGuest: false },
        { id: 'p15', name: '阿明', status: 'bail', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p16', name: 'Marcus', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p17', name: '大力', status: 'in', paid: true, method: 'FPS', isGuest: false },
        { id: 'p18', name: 'Kelvin', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p19', name: '阿軒', status: 'in', paid: true, method: 'PayMe', isGuest: false },
        { id: 'p20', name: 'Tom', status: 'in', paid: true, method: 'Cash', isGuest: false },
      ]
    }
  ];
}

/**
 * 計算單一場次的出席、放飛機與夾場費統計
 */
function calculateSessionStats(session) {
  if (!session) {
    return {
      totalCost: 0,
      inCount: 0,
      bailCount: 0,
      maybeCount: 0,
      outCount: 0,
      chargeableCount: 0,
      feePerPerson: 0,
      paidCount: 0,
      unpaidCount: 0,
      collectedAmount: 0,
      outstandingAmount: 0,
      poolBalance: 0,
      byMethod: { PayMe: 0, FPS: 0, Cash: 0 }
    };
  }

  const totalCost = (Number(session.courtFee) || 0) + (Number(session.extraCost) || 0);
  const participants = session.participants || [];

  const inList = participants.filter(p => p.status === 'in');
  const bailList = participants.filter(p => p.status === 'bail');
  const maybeList = participants.filter(p => p.status === 'maybe');
  const outList = participants.filter(p => p.status === 'out');

  const chargeableList = session.chargeBailers ? [...inList, ...bailList] : inList;
  const chargeableCount = chargeableList.length;

  let feePerPerson = 0;
  if (session.splitMode === 'fixed') {
    feePerPerson = Number(session.fixedAmount) || 0;
  } else if (chargeableCount > 0) {
    const raw = totalCost / chargeableCount;
    if (session.roundingMode === 'ceil_5') {
      feePerPerson = Math.ceil(raw / 5) * 5;
    } else if (session.roundingMode === 'exact') {
      feePerPerson = Math.round(raw * 10) / 10;
    } else {
      feePerPerson = Math.ceil(raw);
    }
  }

  const paidList = chargeableList.filter(p => p.paid);
  const unpaidList = chargeableList.filter(p => !p.paid);

  const collectedAmount = Math.round(paidList.length * feePerPerson * 10) / 10;
  const expectedTotal = Math.round(chargeableCount * feePerPerson * 10) / 10;
  const outstandingAmount = Math.max(0, Math.round((expectedTotal - collectedAmount) * 10) / 10);
  const poolBalance = Math.round((collectedAmount - totalCost) * 10) / 10;

  const byMethod = { PayMe: 0, FPS: 0, Cash: 0 };
  paidList.forEach(p => {
    const m = p.method || 'PayMe';
    if (byMethod[m] !== undefined) {
      byMethod[m] = Math.round((byMethod[m] + feePerPerson) * 10) / 10;
    } else {
      byMethod.PayMe = Math.round((byMethod.PayMe + feePerPerson) * 10) / 10;
    }
  });

  return {
    totalCost,
    inCount: inList.length,
    bailCount: bailList.length,
    maybeCount: maybeList.length,
    outCount: outList.length,
    chargeableCount,
    feePerPerson,
    paidCount: paidList.length,
    unpaidCount: unpaidList.length,
    collectedAmount,
    outstandingAmount,
    poolBalance,
    byMethod
  };
}

// ============================================================================
// 主應用程式組件 (App)
// ============================================================================

export default function App() {
  // 1. 雲端連線與驗證狀態
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('connecting'); // 'connecting' | 'synced' | 'saving' | 'error'

  // 2. 場次、波友名單與管理員密碼 State (由雲端即時同步)
  const [sessions, setSessions] = useState(() => createInitialSessions());
  const [roster, setRoster] = useState(() => DEFAULT_ROSTER);
  const [adminPin, setAdminPin] = useState('1234');

  // 3. 權限與 UI 狀態 (預設為預覽模式 isAdmin = false)
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState(() => sessions[0]?.id || '');
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'stats' | 'roster' | 'history'
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'in' | 'bail' | 'unpaid' | 'other'
  const [statsSortBy, setStatsSortBy] = useState('bail_count'); // 'bail_count' | 'bail_rate' | 'attendance_rate' | 'unpaid'

  // 編輯與表單狀態
  const [isEditingSession, setIsEditingSession] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [guestNameInput, setGuestNameInput] = useState('');
  const [newRosterName, setNewRosterName] = useState('');
  const [newRosterPos, setNewRosterPos] = useState('PG');
  const [showRosterPicker, setShowRosterPicker] = useState(false);

  // Modal 與 Toast 狀態
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [changePinError, setChangePinError] = useState('');

  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const [confirmDeleteSessionId, setConfirmDeleteSessionId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // 雲端匿名登入驗證 (必須在任何雲端讀取前完成)
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error('雲端驗證失敗:', err);
        setSyncStatus('error');
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 監聽雲端即時資料更新 (所有裝置自動同步)
  useEffect(() => {
    if (!user) return;
    setSyncStatus('connecting');
    const stateDocRef = doc(db, 'thursday_hoops', 'main_data');

    const unsubscribe = onSnapshot(
      stateDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.sessions) && data.sessions.length > 0) {
            setSessions(data.sessions);
          }
          if (Array.isArray(data.roster)) {
            setRoster(data.roster);
          }
          if (typeof data.adminPin === 'string' && data.adminPin.length >= 4) {
            setAdminPin(data.adminPin);
          }
          setSyncStatus('synced');
        } else {
          // 首次使用時自動寫入預設示範資料到雲端
          const initialSessions = createInitialSessions();
          setDoc(stateDocRef, {
            sessions: initialSessions,
            roster: DEFAULT_ROSTER,
            adminPin: '1234',
            updatedAt: Date.now()
          })
            .then(() => setSyncStatus('synced'))
            .catch((err) => {
              console.error('初始化雲端資料失敗:', err);
              setSyncStatus('error');
            });
        }
      },
      (err) => {
        console.error('雲端即時同步監聽失敗:', err);
        setSyncStatus('error');
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 寫入變更至雲端資料庫
  const saveToCloud = async (patch) => {
    if (!user) return;
    setSyncStatus('saving');
    try {
      const stateDocRef = doc(db, 'thursday_hoops', 'main_data');
      await setDoc(
        stateDocRef,
        {
          ...patch,
          updatedAt: Date.now(),
          updatedBy: user.uid
        },
        { merge: true }
      );
      setSyncStatus('synced');
    } catch (err) {
      console.error('寫入雲端失敗:', err);
      setSyncStatus('error');
      showToast('雲端同步失敗，請檢查網絡連線');
    }
  };

  // 一鍵複製分享連結俾隊友
  const handleCopyShareLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('已複製連結！貼去波友群組即可同步睇最新數據 🏀');
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToast('已複製連結！貼去波友群組即可同步睇最新數據 🏀');
      } catch {
        showToast('請直接複製瀏覽器網址列分享俾隊友');
      }
      document.body.removeChild(textarea);
    }
  };

  // 確保 activeSessionId 永遠有效
  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId) || sessions[0] || null;
  }, [sessions, activeSessionId]);

  useEffect(() => {
    if (activeSession && activeSession.id !== activeSessionId) {
      setActiveSessionId(activeSession.id);
    }
  }, [activeSession, activeSessionId]);

  // 顯示短暫提示訊息
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? '' : prev));
    }, 2600);
  };

  // ============================================================================
  // 即時統計計算 (單場數據 + 跨場次累積出席率 & 飛機榜)
  // ============================================================================

  const stats = useMemo(() => calculateSessionStats(activeSession), [activeSession]);

  const { playerStatsMap, playerStatsList, globalSummary } = useMemo(() => {
    const map = {};
    let totalPoolFund = 0;
    let totalBails = 0;
    let totalIns = 0;

    // 先將所有常規波友初始化，確保即使未在場次出現也有紀錄
    roster.forEach(r => {
      map[r.name] = {
        name: r.name,
        position: r.position || '',
        inCount: 0,
        bailCount: 0,
        outCount: 0,
        maybeCount: 0,
        totalSessions: 0,
        unpaidAmount: 0,
        attendanceRate: 0,
        bailRate: 0
      };
    });

    sessions.forEach(s => {
      const sStats = calculateSessionStats(s);
      totalPoolFund += sStats.poolBalance;

      (s.participants || []).forEach(p => {
        if (!map[p.name]) {
          map[p.name] = {
            name: p.name,
            position: p.isGuest ? 'Guest' : '',
            inCount: 0,
            bailCount: 0,
            outCount: 0,
            maybeCount: 0,
            totalSessions: 0,
            unpaidAmount: 0,
            attendanceRate: 0,
            bailRate: 0
          };
        }
        const rec = map[p.name];
        rec.totalSessions += 1;

        if (p.status === 'in') {
          rec.inCount += 1;
          totalIns += 1;
        } else if (p.status === 'bail') {
          rec.bailCount += 1;
          totalBails += 1;
        } else if (p.status === 'out') {
          rec.outCount += 1;
        } else if (p.status === 'maybe') {
          rec.maybeCount += 1;
        }

        // 計算尚欠場費
        const isChargeable = p.status === 'in' || (s.chargeBailers && p.status === 'bail');
        if (isChargeable && !p.paid) {
          rec.unpaidAmount = Math.round((rec.unpaidAmount + sStats.feePerPerson) * 10) / 10;
        }
      });
    });

    const list = Object.values(map).map(rec => {
      const committed = rec.inCount + rec.bailCount;
      const attendanceRate = rec.totalSessions > 0
        ? Math.round((rec.inCount / rec.totalSessions) * 100)
        : 0;
      const bailRate = committed > 0
        ? Math.round((rec.bailCount / committed) * 100)
        : 0;

      return {
        ...rec,
        attendanceRate,
        bailRate
      };
    });

    const totalCommitted = totalIns + totalBails;
    const overallBailRate = totalCommitted > 0 ? Math.round((totalBails / totalCommitted) * 100) : 0;

    return {
      playerStatsMap: map,
      playerStatsList: list,
      globalSummary: {
        totalPoolFund: Math.round(totalPoolFund * 10) / 10,
        totalBails,
        totalIns,
        overallBailRate
      }
    };
  }, [sessions, roster]);

  // 排序後的飛機榜/出席率清單
  const sortedStatsList = useMemo(() => {
    const copy = [...playerStatsList];
    copy.sort((a, b) => {
      if (statsSortBy === 'bail_count') {
        return b.bailCount - a.bailCount || b.bailRate - a.bailRate || b.inCount - a.inCount;
      }
      if (statsSortBy === 'bail_rate') {
        return b.bailRate - a.bailRate || b.bailCount - a.bailCount;
      }
      if (statsSortBy === 'attendance_rate') {
        return b.attendanceRate - a.attendanceRate || b.inCount - a.inCount;
      }
      if (statsSortBy === 'unpaid') {
        return b.unpaidAmount - a.unpaidAmount || b.bailCount - a.bailCount;
      }
      return 0;
    });
    return copy;
  }, [playerStatsList, statsSortBy]);

  // 頭號飛機王 & 週四鐵腳王
  const topBailer = useMemo(() => {
    const candidates = playerStatsList.filter(p => p.bailCount > 0);
    if (candidates.length === 0) return null;
    return [...candidates].sort((a, b) => b.bailCount - a.bailCount || b.bailRate - a.bailRate)[0];
  }, [playerStatsList]);

  const topIronman = useMemo(() => {
    const candidates = playerStatsList.filter(p => p.inCount > 0);
    if (candidates.length === 0) return null;
    return [...candidates].sort((a, b) => b.attendanceRate - a.attendanceRate || b.inCount - a.inCount || a.bailCount - b.bailCount)[0];
  }, [playerStatsList]);

  // 過濾後的本場參與者
  const filteredParticipants = useMemo(() => {
    if (!activeSession) return [];
    return activeSession.participants.filter(p => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'in') return p.status === 'in';
      if (filterStatus === 'bail') return p.status === 'bail';
      if (filterStatus === 'unpaid') {
        const isChargeable = p.status === 'in' || (activeSession.chargeBailers && p.status === 'bail');
        return isChargeable && !p.paid;
      }
      if (filterStatus === 'other') return p.status === 'maybe' || p.status === 'out';
      return true;
    });
  }, [activeSession, filterStatus]);

  // ============================================================================
  // 管理員登入 / 登出 / 改密碼
  // ============================================================================

  const handleOpenPinModal = () => {
    setPinInput('');
    setPinError('');
    setShowPinModal(true);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === adminPin) {
      setIsAdmin(true);
      setShowPinModal(false);
      setPinInput('');
      setPinError('');
      showToast('已解鎖管理員模式 🔓');
    } else {
      setPinError('密碼錯誤，請重試（預設密碼：1234）');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setIsEditingSession(false);
    setShowRosterPicker(false);
    setConfirmResetModal(false);
    setConfirmDeleteSessionId(null);
    if (filterStatus === 'unpaid') setFilterStatus('all');
    if (statsSortBy === 'unpaid') setStatsSortBy('bail_count');
    showToast('已切換回預覽模式（唯讀）🔒');
  };

  const handleChangePin = (e) => {
    e.preventDefault();
    const cleaned = newPinInput.trim();
    if (cleaned.length < 4) {
      setChangePinError('新密碼需要至少 4 個字元或數字');
      return;
    }
    if (cleaned !== confirmPinInput.trim()) {
      setChangePinError('兩次輸入的密碼不一致');
      return;
    }
    setAdminPin(cleaned);
    saveToCloud({ adminPin: cleaned });
    setShowChangePinModal(false);
    setNewPinInput('');
    setConfirmPinInput('');
    setChangePinError('');
    showToast('管理員密碼已同步更新至雲端 🔐');
  };

  // ============================================================================
  // 場次與波友操作函式 (僅限管理員)
  // ============================================================================

  const updateActiveSession = (patch) => {
    if (!isAdmin || !activeSession) return;
    const nextSessions = sessions.map(s => (s.id === activeSession.id ? { ...s, ...patch } : s));
    setSessions(nextSessions);
    saveToCloud({ sessions: nextSessions });
  };

  const handleCreateNextThursday = () => {
    if (!isAdmin) return;
    const latestDate = sessions.reduce((max, s) => (s.date > max ? s.date : max), '');
    const nextDate = getNextThursday(latestDate || undefined);
    const refSession = sessions[0] || {};

    const newSession = {
      id: 's_' + Date.now(),
      date: nextDate,
      time: refSession.time || '20:00 - 22:00',
      venue: refSession.venue || '修頓室內場館 (1號場)',
      courtFee: refSession.courtFee ?? 296,
      extraCost: refSession.extraCost ?? 0,
      paymentInfo: refSession.paymentInfo || 'PayMe / FPS: 9123-4567',
      splitMode: refSession.splitMode || 'auto',
      roundingMode: refSession.roundingMode || 'ceil_1',
      fixedAmount: refSession.fixedAmount ?? 40,
      chargeBailers: refSession.chargeBailers ?? true,
      participants: roster.map((r, idx) => ({
        id: `p_${Date.now()}_${idx}`,
        name: r.name,
        status: 'maybe',
        paid: false,
        method: 'PayMe',
        isGuest: false
      }))
    };

    const nextSessions = [newSession, ...sessions];
    setSessions(nextSessions);
    saveToCloud({ sessions: nextSessions });
    setActiveSessionId(newSession.id);
    setActiveTab('dashboard');
    setFilterStatus('all');
    showToast(`已建立新場次：${formatDisplayDate(nextDate)} 🏀`);
  };

  const handleDeleteSession = (sessionId) => {
    if (!isAdmin) return;
    if (sessions.length <= 1) {
      showToast('最少需要保留一個場次紀錄');
      setConfirmDeleteSessionId(null);
      return;
    }
    const remaining = sessions.filter(s => s.id !== sessionId);
    setSessions(remaining);
    saveToCloud({ sessions: remaining });
    if (activeSessionId === sessionId) {
      setActiveSessionId(remaining[0]?.id || '');
    }
    setConfirmDeleteSessionId(null);
    showToast('已刪除該場次紀錄');
  };

  const startEditSession = () => {
    if (!isAdmin || !activeSession) return;
    setEditForm({
      date: activeSession.date,
      time: activeSession.time,
      venue: activeSession.venue,
      courtFee: activeSession.courtFee,
      extraCost: activeSession.extraCost,
      paymentInfo: activeSession.paymentInfo
    });
    setIsEditingSession(true);
  };

  const saveEditSession = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateActiveSession({
      date: editForm.date,
      time: editForm.time,
      venue: editForm.venue,
      courtFee: Number(editForm.courtFee) || 0,
      extraCost: Number(editForm.extraCost) || 0,
      paymentInfo: editForm.paymentInfo
    });
    setIsEditingSession(false);
    showToast('場次資料已更新 ✅');
  };

  const updateParticipant = (participantId, patch) => {
    if (!isAdmin || !activeSession) return;
    const updated = activeSession.participants.map(p =>
      p.id === participantId ? { ...p, ...patch } : p
    );
    updateActiveSession({ participants: updated });
  };

  const removeParticipantFromSession = (participantId) => {
    if (!isAdmin || !activeSession) return;
    const updated = activeSession.participants.filter(p => p.id !== participantId);
    updateActiveSession({ participants: updated });
  };

  const handleAddGuest = (e) => {
    e.preventDefault();
    if (!isAdmin || !activeSession) return;
    const trimmed = guestNameInput.trim();
    if (!trimmed) return;
    if (activeSession.participants.some(p => p.name === trimmed)) {
      showToast(`${trimmed} 已經在今場名單入面`);
      return;
    }
    const newGuest = {
      id: 'g_' + Date.now(),
      name: trimmed,
      status: 'in',
      paid: false,
      method: 'PayMe',
      isGuest: true
    };
    updateActiveSession({ participants: [...activeSession.participants, newGuest] });
    setGuestNameInput('');
    showToast(`已加入臨時波友：${trimmed}`);
  };

  const handleAddFromRosterToSession = (rosterPlayer) => {
    if (!isAdmin || !activeSession) return;
    if (activeSession.participants.some(p => p.name === rosterPlayer.name)) return;
    const newP = {
      id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: rosterPlayer.name,
      status: 'in',
      paid: false,
      method: 'PayMe',
      isGuest: false
    };
    updateActiveSession({ participants: [...activeSession.participants, newP] });
    showToast(`已將 ${rosterPlayer.name} 加入本場名單`);
  };

  const handleAddRosterPlayer = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const trimmed = newRosterName.trim();
    if (!trimmed) return;
    if (roster.some(r => r.name === trimmed)) {
      showToast(`${trimmed} 已經喺常規波友庫入面`);
      return;
    }
    const nextRoster = [...roster, { id: 'r_' + Date.now(), name: trimmed, position: newRosterPos }];
    setRoster(nextRoster);
    saveToCloud({ roster: nextRoster });
    setNewRosterName('');
    showToast(`已新增常規波友：${trimmed}`);
  };

  const handleRemoveRosterPlayer = (rosterId) => {
    if (!isAdmin) return;
    const nextRoster = roster.filter(r => r.id !== rosterId);
    setRoster(nextRoster);
    saveToCloud({ roster: nextRoster });
    showToast('已從常規波友庫移除');
  };

  const handleResetDemoData = () => {
    if (!isAdmin) return;
    const freshSessions = createInitialSessions();
    setSessions(freshSessions);
    setRoster(DEFAULT_ROSTER);
    setActiveSessionId(freshSessions[0].id);
    saveToCloud({ sessions: freshSessions, roster: DEFAULT_ROSTER });
    setConfirmResetModal(false);
    showToast('已重置雲端資料為預設示範資料');
  };

  // ============================================================================
  // UI 渲染
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans selection:bg-orange-500/30">
      {/* 頂部提示 Toast */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-800/95 border border-orange-500/40 text-white px-4 py-2.5 rounded-xl shadow-2xl text-sm font-bold flex items-center gap-2 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 頂部 Header */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-lg border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          {/* 左側 Logo & 標題 */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-600/20 shrink-0 text-xl">
              🏀
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-white truncate">
                  週四籃球聚會
                </h1>
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    管理員模式
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                    <Eye className="w-3 h-3" />
                    預覽模式（唯讀）
                  </span>
                )}

                {/* 雲端即時同步狀態指示燈 */}
                {syncStatus === 'synced' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    <Cloud className="w-3 h-3" />
                    雲端已同步
                  </span>
                )}
                {(syncStatus === 'connecting' || syncStatus === 'saving') && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    {syncStatus === 'saving' ? '同步中...' : '連線中...'}
                  </span>
                )}
                {syncStatus === 'error' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    <CloudOff className="w-3 h-3" />
                    同步異常
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {isAdmin ? '雲端即時同步・出席率・放飛機統計・夾場費' : '雲端即時同步・出席率・放飛機統計'}
              </p>
            </div>
          </div>

          {/* 右側控制：累積數據 + 分享連結 + 管理員登入/登出按鈕 */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setActiveTab('stats')}
                className="flex items-center gap-2 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 px-3 py-1.5 rounded-xl transition-all"
                title="查看飛機榜與出席率"
              >
                <Plane className="w-4 h-4 text-rose-400" />
                <div className="text-right">
                  <div className="text-[10px] text-rose-300/80 leading-none">累積飛機 / 飛機率</div>
                  <div className="text-sm font-black text-rose-400">
                    {globalSummary.totalBails}次 ({globalSummary.overallBailRate}%)
                  </div>
                </div>
              </button>

              {isAdmin && (
                <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl">
                  <Wallet className="w-4 h-4 text-emerald-400" />
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 leading-none">累積波友公數</div>
                    <div className={`text-sm font-bold ${globalSummary.totalPoolFund >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {globalSummary.totalPoolFund >= 0 ? `+HK$${globalSummary.totalPoolFund}` : `-HK$${Math.abs(globalSummary.totalPoolFund)}`}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleCopyShareLink}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition-all"
              title="複製連結分享俾隊友"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {isAdmin ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setNewPinInput('');
                    setConfirmPinInput('');
                    setChangePinError('');
                    setShowChangePinModal(true);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                  title="更改管理員密碼"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
                <button
                  onClick={handleAdminLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-200 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-bold transition-all"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">返回預覽</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleOpenPinModal}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-lg shadow-orange-600/20 transition-all"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>管理員登入</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主要內容區 */}
      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* ===== TAB 1: 主頁點名與夾錢 (Dashboard) ===== */}
        {activeTab === 'dashboard' && activeSession && (
          <>
            {/* 場次選擇器橫條 */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {isAdmin && (
                <button
                  onClick={handleCreateNextThursday}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-md transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>開下週四</span>
                </button>
              )}

              {sessions.map(s => {
                const isSelected = s.id === activeSession.id;
                const sStats = calculateSessionStats(s);
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveSessionId(s.id);
                      setIsEditingSession(false);
                    }}
                    className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-slate-800 border-orange-500 text-white shadow-md'
                        : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <Calendar className={`w-3.5 h-3.5 ${isSelected ? 'text-orange-400' : 'text-slate-500'}`} />
                    <span>{formatDisplayDate(s.date)}</span>
                    {sStats.bailCount > 0 && (
                      <span className={`px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5 ${
                        isSelected ? 'bg-rose-900/70 text-rose-200' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        ✈️{sStats.bailCount}
                      </span>
                    )}
                    {isAdmin && sStats.unpaidCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title={`尚有 ${sStats.unpaidCount} 人未夾錢`} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 場次資訊與核心數據卡片 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
              {!isEditingSession ? (
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-extrabold">
                        {formatDisplayDate(activeSession.date)}
                      </span>
                      <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                        <span>{activeSession.venue}</span>
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {activeSession.time}
                      </span>
                      {isAdmin && (
                        <span className="flex items-center gap-1">
                          <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                          {activeSession.paymentInfo}
                        </span>
                      )}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-2 self-start">
                      <button
                        onClick={startEditSession}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>編輯場地/場租</span>
                      </button>
                      {sessions.length > 1 && (
                        <button
                          onClick={() => setConfirmDeleteSessionId(activeSession.id)}
                          className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 transition-all"
                          title="刪除此場次"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* 管理員：編輯場次表單 */
                <form onSubmit={saveEditSession} className="space-y-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-orange-400">編輯場次及場租資料</h3>
                    <button
                      type="button"
                      onClick={() => setIsEditingSession(false)}
                      className="text-slate-400 hover:text-white p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">日期</label>
                      <input
                        type="date"
                        value={editForm.date || ''}
                        onChange={e => setEditForm({ ...editForm, date: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">時間</label>
                      <input
                        type="text"
                        value={editForm.time || ''}
                        onChange={e => setEditForm({ ...editForm, time: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">場地名稱</label>
                      <input
                        type="text"
                        value={editForm.venue || ''}
                        onChange={e => setEditForm({ ...editForm, venue: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">場租 (HK$)</label>
                      <input
                        type="number"
                        min="0"
                        value={editForm.courtFee ?? 0}
                        onChange={e => setEditForm({ ...editForm, courtFee: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">買水 / 雜費 (HK$)</label>
                      <input
                        type="number"
                        min="0"
                        value={editForm.extraCost ?? 0}
                        onChange={e => setEditForm({ ...editForm, extraCost: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">收款資料 (PayMe / FPS)</label>
                      <input
                        type="text"
                        value={editForm.paymentInfo || ''}
                        onChange={e => setEditForm({ ...editForm, paymentInfo: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingSession(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      儲存變更
                    </button>
                  </div>
                </form>
              )}

              {/* 夾錢計算模式切換與核心數據卡（管理員可見夾場費，預覽模式僅顯示出席及飛機統計） */}
              <div className="mt-4 pt-1">
                {isAdmin ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                          <button
                            onClick={() => updateActiveSession({ splitMode: 'auto' })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              activeSession.splitMode === 'auto'
                                ? 'bg-orange-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            自動平分模式
                          </button>
                          <button
                            onClick={() => updateActiveSession({ splitMode: 'fixed' })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              activeSession.splitMode === 'fixed'
                                ? 'bg-orange-600 text-white shadow'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            固定收費模式
                          </button>
                        </div>

                        <button
                          onClick={() => updateActiveSession({ chargeBailers: !activeSession.chargeBailers })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                            activeSession.chargeBailers
                              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                          title="切換放飛機波友是否需要照夾今場場費"
                        >
                          <Plane className="w-3.5 h-3.5" />
                          <span>放飛機照夾錢：{activeSession.chargeBailers ? '開啟' : '免夾'}</span>
                        </button>
                      </div>

                      {activeSession.splitMode === 'auto' ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-slate-400">進位：</span>
                          {[
                            { id: 'ceil_1', label: '整數 ($1)' },
                            { id: 'ceil_5', label: '進位 $5' },
                            { id: 'exact', label: '準確小數' }
                          ].map(opt => (
                            <button
                              key={opt.id}
                              onClick={() => updateActiveSession({ roundingMode: opt.id })}
                              className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${
                                activeSession.roundingMode === opt.id
                                  ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                                  : 'bg-slate-800 border-slate-700 text-slate-400'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">每人固定夾：</span>
                          <div className="flex items-center bg-slate-950 border border-orange-500/50 rounded-lg px-2.5 py-1">
                            <span className="text-xs text-orange-400 font-bold mr-1">HK$</span>
                            <input
                              type="number"
                              min="0"
                              value={activeSession.fixedAmount}
                              onChange={e => updateActiveSession({ fixedAmount: Number(e.target.value) })}
                              className="w-16 bg-transparent text-sm font-extrabold text-white focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 管理員：4大核心數據卡 */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="bg-gradient-to-br from-orange-600/20 to-amber-600/5 border border-orange-500/30 rounded-xl p-3">
                        <div className="text-[11px] text-orange-300 font-medium flex items-center justify-between">
                          <span>每人應夾費用</span>
                          <DollarSign className="w-3.5 h-3.5 text-orange-400" />
                        </div>
                        <div className="text-2xl font-black text-white mt-0.5">
                          ${stats.feePerPerson}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          總支出 ${stats.totalCost} ÷ {stats.chargeableCount}人分攤
                        </div>
                      </div>

                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                        <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
                          <span>本場出席 & 飛機</span>
                          <Plane className="w-3.5 h-3.5 text-rose-400" />
                        </div>
                        <div className="text-2xl font-black text-white mt-0.5 flex items-baseline gap-2">
                          <span>{stats.inCount} <span className="text-xs font-normal text-slate-400">出席</span></span>
                          {stats.bailCount > 0 && (
                            <span className="text-sm font-extrabold text-rose-400 bg-rose-500/15 px-1.5 py-0.5 rounded border border-rose-500/30">
                              ✈️ {stats.bailCount}飛機
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          本場飛機率：{(stats.inCount + stats.bailCount) > 0 ? Math.round((stats.bailCount / (stats.inCount + stats.bailCount)) * 100) : 0}%・請假 {stats.outCount}
                        </div>
                      </div>

                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                        <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
                          <span>已收夾場費</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                        <div className="text-2xl font-black text-emerald-400 mt-0.5">
                          ${stats.collectedAmount}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          已收 {stats.paidCount} / {stats.chargeableCount} 人
                        </div>
                      </div>

                      <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                        <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
                          <span>尚欠 / 場租差額</span>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                        </div>
                        <div className="text-2xl font-black text-amber-400 mt-0.5">
                          ${stats.outstandingAmount}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {stats.unpaidCount > 0 ? `尚有 ${stats.unpaidCount} 人未俾` : '全員已繳清 🎉'}
                          {stats.poolBalance !== 0 && ` (公數${stats.poolBalance > 0 ? `+${stats.poolBalance}` : stats.poolBalance})`}
                        </div>
                      </div>
                    </div>

                    {/* 收款進度條與各收款渠道統計 */}
                    <div className="mt-3 bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400 font-medium">收數進度 ({stats.paidCount}/{stats.chargeableCount}人)</span>
                          <span className="font-bold text-orange-400">
                            {stats.chargeableCount > 0 ? Math.round((stats.paidCount / stats.chargeableCount) * 100) : 0}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                            style={{ width: `${stats.chargeableCount > 0 ? (stats.paidCount / stats.chargeableCount) * 100 : 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs pt-1 sm:pt-0 sm:pl-4 sm:border-l border-slate-800">
                        <span className="px-2 py-1 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 font-medium">
                          PayMe: ${stats.byMethod.PayMe}
                        </span>
                        <span className="px-2 py-1 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20 font-medium">
                          FPS: ${stats.byMethod.FPS}
                        </span>
                        <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                          現金: ${stats.byMethod.Cash}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  /* 預覽模式：僅顯示出席、放飛機與請假/待定統計 */
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-gradient-to-br from-orange-600/15 to-amber-600/5 border border-orange-500/30 rounded-xl p-3">
                      <div className="text-[11px] text-orange-300 font-medium flex items-center justify-between">
                        <span>本場出席人數</span>
                        <Users className="w-3.5 h-3.5 text-orange-400" />
                      </div>
                      <div className="text-2xl font-black text-white mt-0.5">
                        {stats.inCount} <span className="text-xs font-normal text-slate-400">人</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        總名單 {activeSession.participants.length} 人
                      </div>
                    </div>

                    <div className="bg-slate-950/70 border border-rose-500/30 rounded-xl p-3">
                      <div className="text-[11px] text-rose-300 font-medium flex items-center justify-between">
                        <span>本場放飛機</span>
                        <Plane className="w-3.5 h-3.5 text-rose-400" />
                      </div>
                      <div className="text-2xl font-black text-rose-400 mt-0.5">
                        {stats.bailCount} <span className="text-xs font-normal text-slate-400">人</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        本場飛機率：{(stats.inCount + stats.bailCount) > 0 ? Math.round((stats.bailCount / (stats.inCount + stats.bailCount)) * 100) : 0}%
                      </div>
                    </div>

                    <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                      <div className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
                        <span>請假 / 待定</span>
                        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="text-2xl font-black text-slate-200 mt-0.5">
                        {stats.outCount + stats.maybeCount} <span className="text-xs font-normal text-slate-400">人</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        請假 {stats.outCount}・待定 {stats.maybeCount}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 出席名單與快速點名區 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-500" />
                    <span>{isAdmin ? '波友點名・放飛機紀錄 & 夾場費' : '波友點名 & 放飛機紀錄'}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isAdmin
                      ? '點選「出席 / 放飛機 / 請假」會即時動態更新每位波友嘅累積出席率及飛機率！'
                      : '目前為預覽模式（唯讀），可查看各波友出席狀況、即時出席率及飛機率。'}
                  </p>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => setShowRosterPicker(!showRosterPicker)}
                    className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-orange-400" />
                    <span>從常規名單補加</span>
                  </button>
                )}
              </div>

              {/* 管理員：從常規名單補加波友 */}
              {isAdmin && showRosterPicker && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-bold">點選未在今場名單的常規波友加入：</span>
                    <button onClick={() => setShowRosterPicker(false)} className="text-slate-500 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {roster.filter(r => !activeSession.participants.some(p => p.name === r.name)).length === 0 ? (
                      <span className="text-xs text-slate-500">所有常規波友已在本場名單內</span>
                    ) : (
                      roster
                        .filter(r => !activeSession.participants.some(p => p.name === r.name))
                        .map(r => (
                          <button
                            key={r.id}
                            onClick={() => handleAddFromRosterToSession(r)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-orange-600 text-slate-200 hover:text-white text-xs font-bold transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>{r.name}</span>
                          </button>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* 狀態過濾器 Tabs + 新增臨時朋友 (Guest) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto">
                  {[
                    { id: 'all', label: `全部 (${activeSession.participants.length})` },
                    { id: 'in', label: `出席 (${stats.inCount})` },
                    { id: 'bail', label: `✈️ 放飛機 (${stats.bailCount})` },
                    ...(isAdmin ? [{ id: 'unpaid', label: `未夾錢 (${stats.unpaidCount})` }] : []),
                    { id: 'other', label: `請假/待定 (${stats.maybeCount + stats.outCount})` },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterStatus(tab.id)}
                      className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        filterStatus === tab.id
                          ? 'bg-orange-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {isAdmin && (
                  <form onSubmit={handleAddGuest} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="加入臨時街波友..."
                      value={guestNameInput}
                      onChange={e => setGuestNameInput(e.target.value)}
                      className="flex-1 sm:w-40 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-orange-600 text-white text-xs font-bold border border-slate-700 hover:border-orange-500 transition-all shrink-0"
                    >
                      + 加入
                    </button>
                  </form>
                )}
              </div>

              {/* 波友列表 */}
              <div className="space-y-2.5">
                {filteredParticipants.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-sm">
                    此分類暫無波友紀錄
                  </div>
                ) : (
                  filteredParticipants.map(person => {
                    const pStat = playerStatsMap[person.name] || { attendanceRate: 0, bailCount: 0, bailRate: 0 };
                    const isAttending = person.status === 'in';
                    const isBailed = person.status === 'bail';
                    const isChargeable = isAttending || (activeSession.chargeBailers && isBailed);

                    return (
                      <div
                        key={person.id}
                        className={`p-3 rounded-xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                          isBailed
                            ? 'bg-rose-950/25 border-rose-500/40'
                            : !isAttending
                            ? 'bg-slate-950/40 border-slate-800/60 opacity-75'
                            : isAdmin && person.paid
                            ? 'bg-emerald-950/20 border-emerald-500/30'
                            : 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* 左側：波友名稱 + 即時出席率 / 飛機率 */}
                        <div className="flex items-center justify-between lg:justify-start gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${
                              isBailed
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : isAttending
                                ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}>
                              {person.name.slice(0, 1)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-sm text-white truncate">{person.name}</span>
                                {person.isGuest && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                    臨時
                                  </span>
                                )}
                              </div>
                              {/* 即時更新個人數據標籤 */}
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-[11px]">
                                <span className="text-emerald-400 font-semibold">
                                  出席率 {pStat.attendanceRate}%
                                </span>
                                <span className={`${pStat.bailCount > 0 ? 'text-rose-400 font-bold' : 'text-slate-500'}`}>
                                  ✈️ {pStat.bailCount}次 (飛機率 {pStat.bailRate}%)
                                </span>
                              </div>
                            </div>
                          </div>

                          {isAdmin && (
                            <button
                              onClick={() => removeParticipantFromSession(person.id)}
                              className="lg:hidden p-1.5 text-slate-600 hover:text-rose-400"
                              title="從今場移除"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* 右側：管理員操作按鈕 或 預覽模式唯讀狀態 */}
                        {isAdmin ? (
                          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/60">
                            {/* 四態出席切換 */}
                            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                              {[
                                { id: 'in', label: '出席', activeClass: 'bg-orange-600 text-white' },
                                { id: 'bail', label: '✈️飛機', activeClass: 'bg-rose-600 text-white' },
                                { id: 'maybe', label: '待定', activeClass: 'bg-amber-600 text-white' },
                                { id: 'out', label: '請假', activeClass: 'bg-slate-700 text-white' },
                              ].map(st => (
                                <button
                                  key={st.id}
                                  onClick={() => updateParticipant(person.id, { status: st.id })}
                                  className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                                    person.status === st.id
                                      ? st.activeClass
                                      : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              ))}
                            </div>

                            {/* 夾場費收款控制 (僅需要夾錢時顯示) */}
                            {isChargeable && (
                              <div className="flex items-center gap-1.5">
                                <select
                                  value={person.method || 'PayMe'}
                                  onChange={e => updateParticipant(person.id, { method: e.target.value })}
                                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-orange-500"
                                >
                                  <option value="PayMe">PayMe</option>
                                  <option value="FPS">FPS</option>
                                  <option value="Cash">現金</option>
                                </select>

                                <button
                                  onClick={() => updateParticipant(person.id, { paid: !person.paid })}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-all flex items-center gap-1 ${
                                    person.paid
                                      ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                                      : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                                  }`}
                                >
                                  {person.paid ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>已夾 ${stats.feePerPerson}</span>
                                    </>
                                  ) : (
                                    <span>未夾 ${stats.feePerPerson}</span>
                                  )}
                                </button>
                              </div>
                            )}

                            <button
                              onClick={() => removeParticipantFromSession(person.id)}
                              className="hidden lg:inline-flex p-1.5 text-slate-600 hover:text-rose-400 transition-colors"
                              title="從今場移除"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          /* 預覽模式：僅顯示唯讀出席/放飛機狀態徽章（完全不顯示夾場費） */
                          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/60">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                              person.status === 'in'
                                ? 'bg-orange-600/20 text-orange-300 border-orange-500/40'
                                : person.status === 'bail'
                                ? 'bg-rose-600/20 text-rose-300 border-rose-500/40'
                                : person.status === 'maybe'
                                ? 'bg-amber-600/20 text-amber-300 border-amber-500/40'
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                              {person.status === 'in'
                                ? '出席'
                                : person.status === 'bail'
                                ? '✈️ 放飛機'
                                : person.status === 'maybe'
                                ? '待定'
                                : '請假'}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* ===== TAB 2: 飛機榜與出席率統計 (Stats & Flake Leaderboard) ===== */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            {/* 焦點榮譽 / 恥辱榜卡片 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-rose-950/60 to-slate-900 border border-rose-500/30 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-rose-300 flex items-center gap-1.5">
                    <Plane className="w-4 h-4 text-rose-400" />
                    👑 頭號飛機王
                  </span>
                  <span className="text-[11px] text-rose-300/70">累積放飛機最多</span>
                </div>
                {topBailer ? (
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <div className="text-2xl font-black text-white">{topBailer.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        出席 {topBailer.inCount} 次・飛機率 {topBailer.bailRate}%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-rose-400">{topBailer.bailCount}<span className="text-sm font-bold ml-0.5">次</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 text-sm text-slate-400">暫時未有人放飛機，波品一流！👍</div>
                )}
              </div>

              <div className="bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-400" />
                    🔥 週四鐵腳王
                  </span>
                  <span className="text-[11px] text-emerald-300/70">最高出席率</span>
                </div>
                {topIronman ? (
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <div className="text-2xl font-black text-white">{topIronman.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        出席 {topIronman.inCount} / {topIronman.totalSessions} 場・✈️ {topIronman.bailCount}次
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-emerald-400">{topIronman.attendanceRate}<span className="text-sm font-bold">%</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 text-sm text-slate-400">尚無出席紀錄</div>
                )}
              </div>
            </div>

            {/* 完整排行榜 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-400" />
                    <span>波友出席率 & 飛機榜</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    預早請假不會計入放飛機；飛機率 = 放飛機 ÷ (出席 + 放飛機)
                  </p>
                </div>

                {/* 排序切換器 */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start overflow-x-auto max-w-full">
                  {[
                    { id: 'bail_count', label: '✈️ 飛機次數' },
                    { id: 'bail_rate', label: '📈 飛機率 %' },
                    { id: 'attendance_rate', label: '🏀 出席率 %' },
                    ...(isAdmin ? [{ id: 'unpaid', label: '💰 尚欠場費' }] : []),
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setStatsSortBy(opt.id)}
                      className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        statsSortBy === opt.id
                          ? 'bg-orange-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {sortedStatsList.map((p, idx) => (
                  <div
                    key={p.name}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                        idx === 0
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : idx === 1
                          ? 'bg-slate-700 text-slate-200'
                          : idx === 2
                          ? 'bg-orange-900/40 text-orange-300'
                          : 'bg-slate-900 text-slate-500'
                      }`}>
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-white flex items-center gap-2">
                          <span>{p.name}</span>
                          {p.position && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold">
                              {p.position}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          出席 {p.inCount} 場・請假 {p.outCount} 場・總計 {p.totalSessions} 場
                        </div>
                      </div>
                    </div>

                    {/* 右側指標：出席率、飛機次數、飛機率 (+ 僅管理員可見之欠費狀態) */}
                    <div className={`grid ${isAdmin ? 'grid-cols-4' : 'grid-cols-3'} sm:flex sm:items-center gap-2 sm:gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60`}>
                      <div className="bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800 text-center min-w-[72px]">
                        <div className="text-[10px] text-slate-400">出席率</div>
                        <div className="text-sm font-black text-emerald-400">{p.attendanceRate}%</div>
                      </div>

                      <div className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[72px] ${
                        p.bailCount > 0 ? 'bg-rose-950/40 border-rose-500/40' : 'bg-slate-900 border-slate-800'
                      }`}>
                        <div className="text-[10px] text-slate-400">飛機次數</div>
                        <div className={`text-sm font-black ${p.bailCount > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                          {p.bailCount} 次
                        </div>
                      </div>

                      <div className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[72px] ${
                        p.bailRate >= 25 ? 'bg-rose-950/40 border-rose-500/40' : 'bg-slate-900 border-slate-800'
                      }`}>
                        <div className="text-[10px] text-slate-400">飛機率</div>
                        <div className={`text-sm font-black ${p.bailRate > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                          {p.bailRate}%
                        </div>
                      </div>

                      {isAdmin && (
                        <div className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[78px] ${
                          p.unpaidAmount > 0 ? 'bg-amber-950/40 border-amber-500/40' : 'bg-slate-900 border-slate-800'
                        }`}>
                          <div className="text-[10px] text-slate-400">尚欠場費</div>
                          <div className={`text-sm font-black ${p.unpaidAmount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                            ${p.unpaidAmount}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== TAB 3: 常規波友庫 (Regular Roster) ===== */}
        {activeTab === 'roster' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-orange-400" />
                  <span>週四常規波友庫 ({roster.length}人)</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  每次建立「下週四」新場次時，系統會自動帶入以下常規波友名單。
                </p>
              </div>

              {isAdmin && (
                <button
                  onClick={() => setConfirmResetModal(true)}
                  className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 text-xs font-bold transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重置示範資料</span>
                </button>
              )}
            </div>

            {isAdmin && (
              <form onSubmit={handleAddRosterPlayer} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <input
                  type="text"
                  placeholder="輸入波友花名 / 稱呼..."
                  value={newRosterName}
                  onChange={e => setNewRosterName(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
                <select
                  value={newRosterPos}
                  onChange={e => setNewRosterPos(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="PG">PG 控衛</option>
                  <option value="SG">SG 分衛</option>
                  <option value="SF">SF 小前</option>
                  <option value="PF">PF 大前</option>
                  <option value="C">C 中鋒</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>新增波友</span>
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roster.map(r => {
                const pStat = playerStatsMap[r.name] || { attendanceRate: 0, bailCount: 0, bailRate: 0 };
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 flex items-center justify-center font-black text-sm shrink-0">
                        {r.name.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white truncate">{r.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold">
                            {r.position}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          出席率 {pStat.attendanceRate}%・✈️ {pStat.bailCount}次 ({pStat.bailRate}%)
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => handleRemoveRosterPlayer(r.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-all"
                        title="從常規名單移除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== TAB 4: 歷次紀錄與公數統計 (History & Pool) ===== */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                    <span>{isAdmin ? '過往週四聚會紀錄 & 公數基金' : '過往週四聚會紀錄'}</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isAdmin
                      ? '查看所有星期四波局嘅場租收支、出席人數及公數結餘'
                      : '查看所有星期四波局嘅出席人數及放飛機紀錄'}
                  </p>
                </div>

                {isAdmin && (
                  <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-right self-start sm:self-auto">
                    <div className="text-[10px] text-slate-400">總累積波友公數</div>
                    <div className={`text-lg font-black ${globalSummary.totalPoolFund >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {globalSummary.totalPoolFund >= 0 ? `+HK$${globalSummary.totalPoolFund}` : `-HK$${Math.abs(globalSummary.totalPoolFund)}`}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {sessions.map(s => {
                  const sFin = calculateSessionStats(s);
                  const isCurrent = s.id === activeSession?.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        setActiveSessionId(s.id);
                        setActiveTab('dashboard');
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-slate-800/80 border-orange-500/50'
                          : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-orange-400">
                            {formatDisplayDate(s.date)}
                          </span>
                          <span className="font-bold text-sm text-white">{s.venue}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                          <span>出席：{sFin.inCount}人</span>
                          <span className={sFin.bailCount > 0 ? 'text-rose-400 font-bold' : ''}>
                            ✈️ 放飛機：{sFin.bailCount}人
                          </span>
                          <span>請假：{sFin.outCount}人</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        {isAdmin && (
                          <>
                            <div className="text-right">
                              <div className="text-[10px] text-slate-400">總收 / 總支</div>
                              <div className="text-xs font-bold text-slate-200">
                                ${sFin.collectedAmount} / ${sFin.totalCost}
                              </div>
                            </div>
                            <div className={`px-2.5 py-1 rounded-lg text-xs font-black border ${
                              sFin.poolBalance >= 0
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            }`}>
                              {sFin.poolBalance >= 0 ? `+${sFin.poolBalance}` : sFin.poolBalance}
                            </div>
                          </>
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 底部雲端連線資訊 */}
        {user && (
          <div className="pt-2 pb-4 text-center text-[11px] text-slate-500 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>雲端即時同步已啟用（跨裝置自動更新）</span>
            <span className="font-mono text-[10px] text-slate-600 break-all">
              連線 ID: {user.uid}
            </span>
          </div>
        )}
      </main>

      {/* 底部固定手機導航列 */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 border-t border-slate-800 backdrop-blur-lg">
        <div className="max-w-4xl mx-auto grid grid-cols-4 px-2 py-1.5">
          {[
            { id: 'dashboard', label: isAdmin ? '點名夾錢' : '波友點名', icon: CheckCircle2, badge: isAdmin && stats.unpaidCount > 0 ? stats.unpaidCount : null },
            { id: 'stats', label: '飛機榜/出席率', icon: Plane, badge: globalSummary.totalBails > 0 ? `✈️${globalSummary.totalBails}` : null },
            { id: 'roster', label: '常規波友庫', icon: Users, badge: null },
            { id: 'history', label: isAdmin ? '場次/公數' : '歷史場次', icon: Calendar, badge: null },
          ].map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                  active ? 'text-orange-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-3 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-black leading-tight">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ===== MODAL 1: 管理員密碼登入視窗 ===== */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-500" />
                <span>解鎖管理員模式</span>
              </h3>
              <button onClick={() => setShowPinModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              輸入管理員密碼以管理點名、放飛機紀錄及查看/操作夾場費。（首次預設密碼：<span className="text-orange-400 font-bold">1234</span>）
            </p>
            <form onSubmit={handleAdminLogin} className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                placeholder="輸入密碼..."
                value={pinInput}
                onChange={e => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center text-lg font-black tracking-widest text-white focus:outline-none focus:border-orange-500"
              />
              {pinError && <p className="text-xs text-rose-400 font-bold text-center">{pinError}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold"
                >
                  確認解鎖
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL 2: 更改管理員密碼視窗 ===== */}
      {showChangePinModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-orange-500" />
                <span>更改管理員密碼</span>
              </h3>
              <button onClick={() => setShowChangePinModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleChangePin} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">新密碼（至少 4 位）</label>
                <input
                  type="password"
                  value={newPinInput}
                  onChange={e => {
                    setNewPinInput(e.target.value);
                    setChangePinError('');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">再次確認新密碼</label>
                <input
                  type="password"
                  value={confirmPinInput}
                  onChange={e => {
                    setConfirmPinInput(e.target.value);
                    setChangePinError('');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>
              {changePinError && <p className="text-xs text-rose-400 font-bold">{changePinError}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowChangePinModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold"
                >
                  儲存新密碼
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL 3: 確認刪除場次 ===== */}
      {confirmDeleteSessionId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-white">確定刪除此場次？</h3>
            <p className="text-xs text-slate-400">
              刪除後，該場次的點名、放飛機紀錄及夾場費資料將會永久移除，並即時重新計算出席率與飛機榜。
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDeleteSessionId(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                取消
              </button>
              <button
                onClick={() => handleDeleteSession(confirmDeleteSessionId)}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                確定刪除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL 4: 確認重置示範資料 ===== */}
      {confirmResetModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-black text-white">確定重置所有資料？</h3>
            <p className="text-xs text-slate-400">
              這將會清除你目前儲存的所有場次與波友名單，並還原成初始示範資料（管理員密碼不會改變）。
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmResetModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                取消
              </button>
              <button
                onClick={handleResetDemoData}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                確定重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
