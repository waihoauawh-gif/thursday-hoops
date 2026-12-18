import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, MapPin, Clock, DollarSign, Users, CheckCircle2, 
  XCircle, HelpCircle, Plus, Trash2, Edit3, 
  Wallet, Award, ChevronRight, UserPlus, 
  Settings, Check, RefreshCw, AlertCircle, Sparkles,
  Smartphone, Plane, Flame, Trophy, BarChart3, ShieldAlert
} from 'lucide-react';

// --- 工具函數：計算星期四日期 ---
const getNextThursday = (baseDate = new Date()) => {
  const d = new Date(baseDate);
  const day = d.getDay();
  // 星期四是 4
  const diff = (4 - day + 7) % 7;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
};

const getPrevThursday = (dateStr) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - 7);
  return d.toISOString().split('T')[0];
};

const getFollowingThursday = (dateStr) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
};

const formatHKDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getFullYear()}年${months[d.getMonth()]}${d.getDate()}日 (星期${days[d.getDay()]})`;
};

// --- 預設範例數據 ---
const DEFAULT_ROSTER = [
  { id: 'r1', name: '阿明 (Host)', nickname: '明仔', position: 'PG', isRegular: true },
  { id: 'r2', name: '大隻仔', nickname: 'Big Man', position: 'C', isRegular: true },
  { id: 'r3', name: '神射手阿軒', nickname: '軒少', position: 'SG', isRegular: true },
  { id: 'r4', name: '佐敦偉', nickname: '阿偉', position: 'SF', isRegular: true },
  { id: 'r5', name: '快攻豪', nickname: '豪哥', position: 'PG', isRegular: true },
  { id: 'r6', name: '籃板王阿傑', nickname: '傑仔', position: 'PF', isRegular: true },
  { id: 'r7', name: 'スリーポイント陳', nickname: '陳生', position: 'SG', isRegular: true },
  { id: 'r8', name: '防守鎖阿B', nickname: '阿B', position: 'SF', isRegular: true },
  { id: 'r9', name: '街場Kobe', nickname: '高比良', position: 'SG', isRegular: true },
  { id: 'r10', name: '地板流阿叔', nickname: '強哥', position: 'C', isRegular: true },
  { id: 'r11', name: '三分雨阿謙', nickname: '謙仔', position: 'PF', isRegular: false },
  { id: 'r12', name: '全能阿鋒', nickname: '鋒哥', position: 'SF', isRegular: false },
];

const nextThu = getNextThursday();
const prevThu = getPrevThursday(nextThu);
const prevThu2 = getPrevThursday(prevThu);
const prevThu3 = getPrevThursday(prevThu2);

const DEFAULT_SESSIONS = [
  {
    id: 's_upcoming',
    date: nextThu,
    time: '20:00 - 22:00',
    location: '修頓室內場 (灣仔)',
    courtCost: 296, // 康文署2小時標準場租或私場費用
    extraCost: 60,  // 買水/新波分攤
    extraNote: '買1箱寶礦力',
    splitMode: 'auto', // 'auto' | 'fixed'
    roundingMode: 'ceil_1', // 'exact' | 'ceil_1' | 'ceil_5' | 'ceil_10'
    fixedAmount: 40,
    chargeBailers: true, // 放飛機照夾場費
    paymentInfo: 'PayMe / FPS: 9123 4567 (阿明)',
    notes: '記得帶深淺色波衫！遲到或臨時放飛機照夾場費🏀',
    participants: [
      { id: 'p1', rosterId: 'r1', name: '阿明 (Host)', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2', rosterId: 'r2', name: '大隻仔', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'p3', rosterId: 'r3', name: '神射手阿軒', status: 'in', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p4', rosterId: 'r4', name: '佐敦偉', status: 'bail', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p5', rosterId: 'r5', name: '快攻豪', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
      { id: 'p6', rosterId: 'r6', name: '籃板王阿傑', status: 'in', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p7', rosterId: 'r7', name: 'スリーポイント陳', status: 'in', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p8', rosterId: 'r8', name: '防守鎖阿B', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p9', rosterId: 'r9', name: '街場Kobe', status: 'bail', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p10', rosterId: 'r10', name: '地板流阿叔', status: 'out', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p11', rosterId: null, name: '阿軒朋友 (細孖)', status: 'in', paid: false, paymentMethod: 'PayMe', isGuest: true },
    ]
  },
  {
    id: 's_past_1',
    date: prevThu,
    time: '19:00 - 21:00',
    location: '彩虹道體育館',
    courtCost: 296,
    extraCost: 0,
    extraNote: '',
    splitMode: 'fixed',
    roundingMode: 'ceil_1',
    fixedAmount: 35,
    chargeBailers: true,
    paymentInfo: 'PayMe / FPS: 9123 4567 (阿明)',
    notes: '上週齊人好波！盈餘撥入公數基金買新波。',
    participants: [
      { id: 'pp1', rosterId: 'r1', name: '阿明 (Host)', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp2', rosterId: 'r2', name: '大隻仔', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'pp3', rosterId: 'r3', name: '神射手阿軒', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp4', rosterId: 'r4', name: '佐敦偉', status: 'bail', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp5', rosterId: 'r5', name: '快攻豪', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
      { id: 'pp6', rosterId: 'r6', name: '籃板王阿傑', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp7', rosterId: 'r7', name: 'スリーポイント陳', status: 'out', paid: false, paymentMethod: 'FPS', isGuest: false },
      { id: 'pp8', rosterId: 'r8', name: '防守鎖阿B', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp9', rosterId: 'r9', name: '街場Kobe', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'pp10', rosterId: 'r10', name: '地板流阿叔', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
    ]
  },
  {
    id: 's_past_2',
    date: prevThu2,
    time: '20:00 - 22:00',
    location: '渣華道體育館 (北角)',
    courtCost: 296,
    extraCost: 44,
    extraNote: '買水',
    splitMode: 'auto',
    roundingMode: 'ceil_1',
    fixedAmount: 35,
    chargeBailers: true,
    paymentInfo: 'PayMe / FPS: 9123 4567 (阿明)',
    notes: '阿偉同Kobe臨時OT放飛機！',
    participants: [
      { id: 'p2_1', rosterId: 'r1', name: '阿明 (Host)', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_2', rosterId: 'r2', name: '大隻仔', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'p2_3', rosterId: 'r3', name: '神射手阿軒', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_4', rosterId: 'r4', name: '佐敦偉', status: 'bail', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_5', rosterId: 'r5', name: '快攻豪', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
      { id: 'p2_6', rosterId: 'r6', name: '籃板王阿傑', status: 'out', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_7', rosterId: 'r7', name: 'スリーポイント陳', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'p2_8', rosterId: 'r8', name: '防守鎖阿B', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_9', rosterId: 'r9', name: '街場Kobe', status: 'bail', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p2_10', rosterId: 'r10', name: '地板流阿叔', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
    ]
  },
  {
    id: 's_past_3',
    date: prevThu3,
    time: '20:00 - 22:00',
    location: '修頓室內場 (灣仔)',
    courtCost: 296,
    extraCost: 0,
    extraNote: '',
    splitMode: 'fixed',
    roundingMode: 'ceil_1',
    fixedAmount: 35,
    chargeBailers: false,
    paymentInfo: 'PayMe / FPS: 9123 4567 (阿明)',
    notes: '第一週開季波局！',
    participants: [
      { id: 'p3_1', rosterId: 'r1', name: '阿明 (Host)', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_2', rosterId: 'r2', name: '大隻仔', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'p3_3', rosterId: 'r3', name: '神射手阿軒', status: 'bail', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_4', rosterId: 'r4', name: '佐敦偉', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_5', rosterId: 'r5', name: '快攻豪', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
      { id: 'p3_6', rosterId: 'r6', name: '籃板王阿傑', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_7', rosterId: 'r7', name: 'スリーポイント陳', status: 'in', paid: true, paymentMethod: 'FPS', isGuest: false },
      { id: 'p3_8', rosterId: 'r8', name: '防守鎖阿B', status: 'in', paid: true, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_9', rosterId: 'r9', name: '街場Kobe', status: 'bail', paid: false, paymentMethod: 'PayMe', isGuest: false },
      { id: 'p3_10', rosterId: 'r10', name: '地板流阿叔', status: 'in', paid: true, paymentMethod: 'Cash', isGuest: false },
    ]
  }
];

export default function App() {
  // --- 狀態管理 ---
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('hk_thursday_hoops_sessions_v2');
      return saved ? JSON.parse(saved) : DEFAULT_SESSIONS;
    } catch (e) {
      return DEFAULT_SESSIONS;
    }
  });

  const [roster, setRoster] = useState(() => {
    try {
      const saved = localStorage.getItem('hk_thursday_hoops_roster_v2');
      return saved ? JSON.parse(saved) : DEFAULT_ROSTER;
    } catch (e) {
      return DEFAULT_ROSTER;
    }
  });

  const [activeSessionId, setActiveSessionId] = useState(() => {
    return sessions[0]?.id || 's_upcoming';
  });

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'stats' | 'roster' | 'history'
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'in' | 'bail' | 'unpaid' | 'other'
  const [statsSortBy, setStatsSortBy] = useState('bail_count'); // 'bail_count' | 'bail_rate' | 'attendance_rate' | 'unpaid'
  const [toastMessage, setToastMessage] = useState(null);

  // Modals / 編輯狀態
  const [isEditingSession, setIsEditingSession] = useState(false);
  const [newGuestName, setNewGuestName] = useState('');
  const [showRosterPicker, setShowRosterPicker] = useState(false);
  const [newRosterPlayer, setNewRosterPlayer] = useState({ name: '', position: 'SF', isRegular: true });
  const [confirmResetModal, setConfirmResetModal] = useState(false);

  // --- 儲存至 LocalStorage ---
  useEffect(() => {
    try {
      localStorage.setItem('hk_thursday_hoops_sessions_v2', JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions', e);
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem('hk_thursday_hoops_roster_v2', JSON.stringify(roster));
    } catch (e) {
      console.error('Failed to save roster', e);
    }
  }, [roster]);

  // 顯示提示 Toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // --- 當前選中場次 ---
  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId) || sessions[0];
  }, [sessions, activeSessionId]);

  // 更新當前場次資料
  const updateActiveSession = (updater) => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSession.id) {
        return typeof updater === 'function' ? updater(s) : { ...s, ...updater };
      }
      return s;
    }));
  };

  // --- 單場費用計算輔助函數 ---
  const calculateSessionFinancials = (s) => {
    const totalCost = (Number(s.courtCost) || 0) + (Number(s.extraCost) || 0);
    const inParticipants = s.participants.filter(p => p.status === 'in');
    const bailParticipants = s.participants.filter(p => p.status === 'bail');
    const maybeParticipants = s.participants.filter(p => p.status === 'maybe');
    const outParticipants = s.participants.filter(p => p.status === 'out');

    // 需要夾場費的人（出席者 + 若啟用「放飛機照夾」則包含放飛機者）
    const chargeableParticipants = s.chargeBailers
      ? s.participants.filter(p => p.status === 'in' || p.status === 'bail')
      : inParticipants;

    const chargeableCount = chargeableParticipants.length;

    let feePerPerson = 0;
    if (s.splitMode === 'fixed') {
      feePerPerson = Number(s.fixedAmount) || 0;
    } else {
      if (chargeableCount > 0) {
        const rawSplit = totalCost / chargeableCount;
        if (s.roundingMode === 'exact') {
          feePerPerson = Math.round(rawSplit * 10) / 10;
        } else if (s.roundingMode === 'ceil_1') {
          feePerPerson = Math.ceil(rawSplit);
        } else if (s.roundingMode === 'ceil_5') {
          feePerPerson = Math.ceil(rawSplit / 5) * 5;
        } else if (s.roundingMode === 'ceil_10') {
          feePerPerson = Math.ceil(rawSplit / 10) * 10;
        }
      }
    }

    const expectedTotalRevenue = chargeableCount * feePerPerson;
    const paidParticipants = chargeableParticipants.filter(p => p.paid);
    const unpaidParticipants = chargeableParticipants.filter(p => !p.paid);

    const collectedAmount = paidParticipants.length * feePerPerson;
    const outstandingAmount = unpaidParticipants.length * feePerPerson;
    const poolBalance = expectedTotalRevenue - totalCost;

    const byMethod = {
      PayMe: paidParticipants.filter(p => p.paymentMethod === 'PayMe').length * feePerPerson,
      FPS: paidParticipants.filter(p => p.paymentMethod === 'FPS').length * feePerPerson,
      Cash: paidParticipants.filter(p => p.paymentMethod === 'Cash').length * feePerPerson,
    };

    return {
      totalCost,
      inCount: inParticipants.length,
      bailCount: bailParticipants.length,
      maybeCount: maybeParticipants.length,
      outCount: outParticipants.length,
      chargeableCount,
      feePerPerson,
      expectedTotalRevenue,
      paidCount: paidParticipants.length,
      unpaidCount: unpaidParticipants.length,
      collectedAmount,
      outstandingAmount,
      poolBalance,
      byMethod,
      inParticipants,
      bailParticipants,
      maybeParticipants,
      outParticipants,
      chargeableParticipants,
      paidParticipants,
      unpaidParticipants
    };
  };

  // --- 當前場次統計 ---
  const stats = useMemo(() => {
    if (!activeSession) return null;
    return calculateSessionFinancials(activeSession);
  }, [activeSession]);

  // --- 即時計算所有波友跨場次「出席率、飛機次數、飛機率」 ---
  const playerStatsMap = useMemo(() => {
    const map = {};

    // 先從常規波友庫初始化
    roster.forEach(r => {
      map[r.id] = {
        key: r.id,
        rosterId: r.id,
        name: r.name,
        position: r.position || 'SF',
        isRegular: r.isRegular,
        isGuest: false,
        totalSessions: 0,      // 被列入名單總場數
        committedSessions: 0,  // 應出席場數 (出席 + 放飛機)
        attendedCount: 0,      // 實際出席次數 (status === 'in')
        bailCount: 0,          // 飛機次數 (status === 'bail')
        excusedCount: 0,       // 請假/缺席次數 (status === 'out')
        maybeCount: 0,         // 待定次數 (status === 'maybe')
        unpaidCount: 0,        // 尚欠場費次數
        unpaidAmount: 0,       // 尚欠總金額
        totalPaidAmount: 0,    // 累積已夾金額
      };
    });

    // 遍歷所有星期四場次進行即時統計
    sessions.forEach(s => {
      const sFin = calculateSessionFinancials(s);
      s.participants.forEach(p => {
        const key = p.rosterId || `guest_${p.name}`;
        if (!map[key]) {
          map[key] = {
            key,
            rosterId: p.rosterId || null,
            name: p.name,
            position: 'G/F',
            isRegular: false,
            isGuest: true,
            totalSessions: 0,
            committedSessions: 0,
            attendedCount: 0,
            bailCount: 0,
            excusedCount: 0,
            maybeCount: 0,
            unpaidCount: 0,
            unpaidAmount: 0,
            totalPaidAmount: 0,
          };
        }

        const entry = map[key];
        entry.totalSessions += 1;

        if (p.status === 'in') {
          entry.attendedCount += 1;
          entry.committedSessions += 1;
        } else if (p.status === 'bail') {
          entry.bailCount += 1;
          entry.committedSessions += 1;
        } else if (p.status === 'out') {
          entry.excusedCount += 1;
        } else if (p.status === 'maybe') {
          entry.maybeCount += 1;
        }

        const isChargeable = p.status === 'in' || (s.chargeBailers && p.status === 'bail');
        if (isChargeable) {
          if (p.paid) {
            entry.totalPaidAmount += sFin.feePerPerson;
          } else {
            entry.unpaidCount += 1;
            entry.unpaidAmount += sFin.feePerPerson;
          }
        }
      });
    });

    // 計算百分比：出席率 & 飛機率
    Object.values(map).forEach(entry => {
      // 出席率 = 實際出席次數 / 總場次 (若無場次則 0%)
      entry.attendanceRate = entry.totalSessions > 0
        ? Math.round((entry.attendedCount / entry.totalSessions) * 100)
        : 0;

      // 飛機率 = 放飛機次數 / 報名應出席場數 (出席 + 放飛機)
      entry.bailRate = entry.committedSessions > 0
        ? Math.round((entry.bailCount / entry.committedSessions) * 100)
        : 0;
    });

    return map;
  }, [sessions, roster]);

  // 取得單一參加者的即時統計數據
  const getParticipantRealtimeStats = (participant) => {
    const key = participant.rosterId || `guest_${participant.name}`;
    return playerStatsMap[key] || {
      attendedCount: 0,
      bailCount: 0,
      totalSessions: 0,
      committedSessions: 0,
      attendanceRate: 0,
      bailRate: 0,
      unpaidAmount: 0
    };
  };

  // 排行榜排序列表
  const sortedLeaderboard = useMemo(() => {
    const list = Object.values(playerStatsMap).filter(p => p.totalSessions > 0 || p.isRegular);
    return list.sort((a, b) => {
      if (statsSortBy === 'bail_count') {
        if (b.bailCount !== a.bailCount) return b.bailCount - a.bailCount;
        return b.bailRate - a.bailRate;
      }
      if (statsSortBy === 'bail_rate') {
        if (b.bailRate !== a.bailRate) return b.bailRate - a.bailRate;
        return b.bailCount - a.bailCount;
      }
      if (statsSortBy === 'attendance_rate') {
        if (b.attendanceRate !== a.attendanceRate) return b.attendanceRate - a.attendanceRate;
        return b.attendedCount - a.attendedCount;
      }
      if (statsSortBy === 'unpaid') {
        if (b.unpaidAmount !== a.unpaidAmount) return b.unpaidAmount - a.unpaidAmount;
        return b.bailCount - a.bailCount;
      }
      return 0;
    });
  }, [playerStatsMap, statsSortBy]);

  // 全隊總計飛機數據與累積公數基金
  const globalSummary = useMemo(() => {
    let totalBails = 0;
    let totalAttendances = 0;
    let poolFund = 0;

    sessions.forEach(s => {
      const sFin = calculateSessionFinancials(s);
      totalBails += sFin.bailCount;
      totalAttendances += sFin.inCount;
      if (sFin.chargeableCount > 0) {
        const actualRevenue = sFin.paidCount * sFin.feePerPerson;
        poolFund += (actualRevenue - sFin.totalCost);
      }
    });

    const overallBailRate = (totalAttendances + totalBails) > 0
      ? Math.round((totalBails / (totalAttendances + totalBails)) * 100)
      : 0;

    return {
      totalBails,
      totalAttendances,
      overallBailRate,
      totalPoolFund: poolFund
    };
  }, [sessions]);

  // --- 參加者操作函數 ---
  const toggleAttendanceStatus = (participantId, targetStatus) => {
    updateActiveSession(session => ({
      ...session,
      participants: session.participants.map(p => {
        if (p.id !== participantId) return p;
        // 如果變成請假或待定，自動取消已夾錢標記以免計錯數
        const canBeCharged = targetStatus === 'in' || (session.chargeBailers && targetStatus === 'bail');
        const newPaid = canBeCharged ? p.paid : false;
        return { ...p, status: targetStatus, paid: newPaid };
      })
    }));
  };

  const togglePaidStatus = (participantId) => {
    updateActiveSession(session => ({
      ...session,
      participants: session.participants.map(p => {
        if (p.id !== participantId) return p;
        const newPaid = !p.paid;
        // 如果原本係請假或待定，一撳俾錢自動改為出席
        const newStatus = (newPaid && p.status !== 'in' && p.status !== 'bail') ? 'in' : p.status;
        return { ...p, paid: newPaid, status: newStatus };
      })
    }));
  };

  const changePaymentMethod = (participantId, method) => {
    updateActiveSession(session => ({
      ...session,
      participants: session.participants.map(p => {
        if (p.id !== participantId) return p;
        const newStatus = (p.status !== 'in' && p.status !== 'bail') ? 'in' : p.status;
        return { ...p, paymentMethod: method, paid: true, status: newStatus };
      })
    }));
  };

  const addGuestParticipant = (e) => {
    e.preventDefault();
    if (!newGuestName.trim()) return;
    const newParticipant = {
      id: 'p_' + Date.now(),
      rosterId: null,
      name: newGuestName.trim(),
      status: 'in',
      paid: false,
      paymentMethod: 'PayMe',
      isGuest: true
    };
    updateActiveSession(session => ({
      ...session,
      participants: [...session.participants, newParticipant]
    }));
    setNewGuestName('');
    showToast(`已加入波友：${newParticipant.name}`);
  };

  const removeParticipant = (participantId) => {
    updateActiveSession(session => ({
      ...session,
      participants: session.participants.filter(p => p.id !== participantId)
    }));
  };

  const addFromRosterToSession = (rosterPlayer) => {
    const exists = activeSession.participants.some(p => p.rosterId === rosterPlayer.id || p.name === rosterPlayer.name);
    if (exists) {
      showToast(`${rosterPlayer.name} 已經喺名單入面！`);
      return;
    }
    const newP = {
      id: 'p_' + Date.now() + Math.random().toString(36).substring(2, 5),
      rosterId: rosterPlayer.id,
      name: rosterPlayer.name,
      status: 'in',
      paid: false,
      paymentMethod: 'PayMe',
      isGuest: false
    };
    updateActiveSession(s => ({
      ...s,
      participants: [...s.participants, newP]
    }));
    showToast(`已加入 ${rosterPlayer.name}`);
  };

  const importAllRegulars = () => {
    const regulars = roster.filter(r => r.isRegular);
    let addedCount = 0;
    const currentParticipants = [...activeSession.participants];

    regulars.forEach(reg => {
      const exists = currentParticipants.some(p => p.rosterId === reg.id || p.name === reg.name);
      if (!exists) {
        currentParticipants.push({
          id: 'p_' + Date.now() + Math.random().toString(36).substring(2, 6),
          rosterId: reg.id,
          name: reg.name,
          status: 'in',
          paid: false,
          paymentMethod: 'PayMe',
          isGuest: false
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      updateActiveSession({ participants: currentParticipants });
      showToast(`已一鍵加入 ${addedCount} 位常規波友！`);
    } else {
      showToast('所有常規波友已經喺名單入面啦！');
    }
  };

  // --- 建立新星期四場次 ---
  const createNextThursdaySession = () => {
    // 找出目前最新一場的日期，計算再下一個星期四
    const sortedDates = [...sessions].map(s => s.date).sort();
    const latestDate = sortedDates[sortedDates.length - 1] || getNextThursday();
    const targetDate = getFollowingThursday(latestDate);

    const regularPlayers = roster.filter(r => r.isRegular).map((r, idx) => ({
      id: `p_${Date.now()}_${idx}`,
      rosterId: r.id,
      name: r.name,
      status: 'in',
      paid: false,
      paymentMethod: 'PayMe',
      isGuest: false
    }));

    const newSession = {
      id: 's_' + Date.now(),
      date: targetDate,
      time: activeSession?.time || '20:00 - 22:00',
      location: activeSession?.location || '修頓室內場 (灣仔)',
      courtCost: activeSession?.courtCost ?? 296,
      extraCost: 0,
      extraNote: '',
      splitMode: activeSession?.splitMode || 'auto',
      roundingMode: activeSession?.roundingMode || 'ceil_1',
      fixedAmount: activeSession?.fixedAmount || 40,
      chargeBailers: activeSession?.chargeBailers ?? true,
      paymentInfo: activeSession?.paymentInfo || 'PayMe / FPS: 9123 4567',
      notes: '記得帶深淺色波衫！🏀',
      participants: regularPlayers
    };

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveTab('dashboard');
    showToast(`已建立 ${formatHKDate(targetDate)} 聚會！`);
  };

  const deleteCurrentSession = () => {
    if (sessions.length <= 1) {
      showToast('最少要保留一場聚會紀錄！');
      return;
    }
    const remaining = sessions.filter(s => s.id !== activeSession.id);
    setSessions(remaining);
    setActiveSessionId(remaining[0].id);
    showToast('已刪除該場次紀錄');
  };

  // --- 常用波友名單 (Roster) 操作 ---
  const handleAddRosterPlayer = (e) => {
    e.preventDefault();
    if (!newRosterPlayer.name.trim()) return;
    const item = {
      id: 'r_' + Date.now(),
      name: newRosterPlayer.name.trim(),
      position: newRosterPlayer.position,
      isRegular: newRosterPlayer.isRegular
    };
    setRoster(prev => [...prev, item]);
    setNewRosterPlayer({ name: '', position: 'SF', isRegular: true });
    showToast(`已新增波友 ${item.name} 到名單庫`);
  };

  const toggleRosterRegular = (id) => {
    setRoster(prev => prev.map(r => r.id === id ? { ...r, isRegular: !r.isRegular } : r));
  };

  const deleteRosterPlayer = (id) => {
    setRoster(prev => prev.filter(r => r.id !== id));
    showToast('已從波友庫移除');
  };

  const resetAllData = () => {
    setSessions(DEFAULT_SESSIONS);
    setRoster(DEFAULT_ROSTER);
    setActiveSessionId(DEFAULT_SESSIONS[0].id);
    setConfirmResetModal(false);
    showToast('已還原預設範例數據！');
  };

  // 篩選顯示的參加者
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24 selection:bg-orange-500 selection:text-white">
      {/* 頂部提示 Toast */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-orange-600 text-white px-5 py-3 rounded-full shadow-2xl shadow-orange-600/40 flex items-center gap-2 text-sm font-bold animate-bounce border border-orange-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 頂部 Header 籃球熱血風格 */}
      <header className="bg-gradient-to-r from-slate-900 via-slate-900 to-orange-950/60 border-b border-slate-800 sticky top-0 z-30 backdrop-blur-md bg-opacity-90">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/20 border border-orange-400/30">
              <span className="text-xl" role="img" aria-label="basketball">🏀</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-tight text-white">週四籃球聚會</h1>
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  Thursday Hoops
                </span>
              </div>
              <p className="text-xs text-slate-400">即時出席率・放飛機統計・夾場費紀錄</p>
            </div>
          </div>

          {/* 頂部即時統計 Badges：總飛機次數 & 累積公數 */}
          <div className="hidden sm:flex items-center gap-2">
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

            <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <div className="text-right">
                <div className="text-[10px] text-slate-400 leading-none">累積波友公數</div>
                <div className={`text-sm font-bold ${globalSummary.totalPoolFund >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {globalSummary.totalPoolFund >= 0 ? `+HK$${globalSummary.totalPoolFund}` : `-HK$${Math.abs(globalSummary.totalPoolFund)}`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 場次切換列 (Session Switcher Bar) */}
        <div className="bg-slate-900/90 border-t border-slate-800/80 px-4 py-2">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              {sessions.map((s) => {
                const isSelected = s.id === activeSession?.id;
                const sInCount = s.participants.filter(p => p.status === 'in').length;
                const sBailCount = s.participants.filter(p => p.status === 'bail').length;
                const sUnpaidCount = s.participants.filter(
                  p => (p.status === 'in' || (s.chargeBailers && p.status === 'bail')) && !p.paid
                ).length;
                return (
                  <button
                    key={s.id}
                    onClick={() => setActiveSessionId(s.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                      isSelected
                        ? 'bg-orange-600 text-white border-orange-500 shadow-md shadow-orange-600/25 font-bold'
                        : 'bg-slate-800/70 text-slate-300 border-slate-700/70 hover:bg-slate-800'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 opacity-80" />
                    <span>{s.date.slice(5)} (週四)</span>
                    <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                      isSelected ? 'bg-black/25 text-white' : 'bg-slate-700 text-slate-300'
                    }`}>
                      {sInCount}人
                    </span>
                    {sBailCount > 0 && (
                      <span className={`px-1.5 py-0.2 rounded text-[10px] flex items-center gap-0.5 ${
                        isSelected ? 'bg-rose-900/70 text-rose-200' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        ✈️{sBailCount}
                      </span>
                    )}
                    {sUnpaidCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title={`尚有 ${sUnpaidCount} 人未夾錢`} />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={createNextThursdaySession}
              className="shrink-0 bg-slate-800 hover:bg-orange-600/20 text-orange-400 border border-orange-500/40 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
              title="建立下一個星期四場次"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增下週四</span>
            </button>
          </div>
        </div>
      </header>

      {/* 主體內容區 */}
      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-5">
        
        {/* ===== TAB 1: 當日場次管理 & 點名夾錢 (Dashboard) ===== */}
        {activeTab === 'dashboard' && activeSession && stats && (
          <>
            {/* 場次資訊與費用設定卡 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatHKDate(activeSession.date)}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-500 shrink-0" />
                    <span>{activeSession.location}</span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {activeSession.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                      {activeSession.paymentInfo}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <button
                    onClick={() => setIsEditingSession(!isEditingSession)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                      isEditingSession 
                        ? 'bg-orange-600 text-white border-orange-500' 
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingSession ? '完成修改' : '修改場次/場租'}</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('stats')}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 transition-all"
                  >
                    <Plane className="w-3.5 h-3.5" />
                    <span>飛機榜 / 出席率</span>
                  </button>
                </div>
              </div>

              {/* 展開編輯場次設定面板 */}
              {isEditingSession && (
                <div className="my-4 p-4 bg-slate-950/90 border border-orange-500/30 rounded-xl space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                      <Settings className="w-4 h-4" />
                      場次基本資料與費用設定
                    </h3>
                    <button
                      onClick={deleteCurrentSession}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2 py-1 rounded bg-rose-950/40 border border-rose-800/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      刪除此場次
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">聚會日期 (星期四)</label>
                      <input
                        type="date"
                        value={activeSession.date}
                        onChange={(e) => updateActiveSession({ date: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">時間時段</label>
                      <input
                        type="text"
                        placeholder="例如: 20:00 - 22:00"
                        value={activeSession.time}
                        onChange={(e) => updateActiveSession({ time: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">場館 / 地點名稱</label>
                      <input
                        type="text"
                        placeholder="例如: 修頓室內場 / 彩虹道體育館"
                        value={activeSession.location}
                        onChange={(e) => updateActiveSession({ location: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">場租費用 (HK$)</label>
                      <input
                        type="number"
                        min="0"
                        value={activeSession.courtCost}
                        onChange={(e) => updateActiveSession({ courtCost: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-bold text-orange-400 focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">其他雜費 (HK$ 如買水/買波)</label>
                      <input
                        type="number"
                        min="0"
                        value={activeSession.extraCost}
                        onChange={(e) => updateActiveSession({ extraCost: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">雜費項目說明</label>
                      <input
                        type="text"
                        placeholder="例如: 買水 / 買新波"
                        value={activeSession.extraNote}
                        onChange={(e) => updateActiveSession({ extraNote: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">收款過數資料 (PayMe / FPS 號碼)</label>
                      <input
                        type="text"
                        value={activeSession.paymentInfo}
                        onChange={(e) => updateActiveSession({ paymentInfo: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">聚會備註</label>
                      <input
                        type="text"
                        value={activeSession.notes}
                        onChange={(e) => updateActiveSession({ notes: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 夾錢計算模式切換與「放飛機照夾場費」規則開關 */}
              <div className="mt-4 pt-1">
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

                    {/* 放飛機照夾場費開關 */}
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

                  {/* 根據模式顯示進位選項或固定金額輸入 */}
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
                          onChange={(e) => updateActiveSession({ fixedAmount: Number(e.target.value) })}
                          className="w-16 bg-transparent text-sm font-extrabold text-white focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 4大核心數據卡 (包含即時出席率與本場放飛機統計) */}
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
              </div>
            </div>

            {/* 出席名單與快速點名夾錢區 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-500" />
                    <span>波友點名・放飛機紀錄 & 夾場費</span>
                  </h3>
                  <p className="text-xs text-slate-400">點選「出席 / 放飛機 / 請假」會即時動態更新每位波友嘅累積出席率及飛機率！</p>
                </div>

                {/* 快速加入常客按鈕 */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={importAllRegulars}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-orange-400 border border-orange-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>一鍵匯入常客</span>
                  </button>
                  <button
                    onClick={() => setShowRosterPicker(!showRosterPicker)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>從波友庫揀人</span>
                  </button>
                </div>
              </div>

              {/* 從常用波友庫揀人展開面板 */}
              {showRosterPicker && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>點選波友即時加入本場名單：</span>
                    <button onClick={() => setShowRosterPicker(false)} className="text-orange-400 font-bold">收起</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {roster.map(r => {
                      const alreadyIn = activeSession.participants.some(p => p.rosterId === r.id || p.name === r.name);
                      return (
                        <button
                          key={r.id}
                          disabled={alreadyIn}
                          onClick={() => addFromRosterToSession(r)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border transition-all ${
                            alreadyIn
                              ? 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed'
                              : 'bg-slate-800 hover:bg-orange-600 hover:text-white text-slate-200 border-slate-700'
                          }`}
                        >
                          <span>{r.name}</span>
                          <span className="text-[10px] opacity-60">({r.position})</span>
                          {alreadyIn ? <Check className="w-3 h-3 text-emerald-500" /> : <Plus className="w-3 h-3" />}
                        </button>
                      );
                    })}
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
                    { id: 'unpaid', label: `未夾錢 (${stats.unpaidCount})` },
                    { id: 'other', label: `請假/待定 (${stats.maybeCount + stats.outCount})` },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterStatus(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                        filterStatus === tab.id
                          ? 'bg-slate-800 text-orange-400 shadow-sm border border-slate-700'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* 新增臨時波友 Guest 表單 */}
                <form onSubmit={addGuestParticipant} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="加臨時波友 / 街客名..."
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    className="flex-1 sm:w-48 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 shadow-md shadow-orange-600/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>加入</span>
                  </button>
                </form>
              </div>

              {/* 參加者列表 (附帶即時出席率、飛機次數、飛機率徽章) */}
              <div className="space-y-2.5">
                {filteredParticipants.length === 0 ? (
                  <div className="text-center py-10 bg-slate-950/40 rounded-xl border border-dashed border-slate-800 text-slate-500 text-sm">
                    呢個分類暫時無波友紀錄 🏀
                  </div>
                ) : (
                  filteredParticipants.map((person, index) => {
                    const isAttending = person.status === 'in';
                    const isBailed = person.status === 'bail';
                    const isChargeable = isAttending || (activeSession.chargeBailers && isBailed);
                    const pStats = getParticipantRealtimeStats(person);

                    return (
                      <div
                        key={person.id}
                        className={`p-3 rounded-xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                          isBailed
                            ? 'bg-rose-950/25 border-rose-500/40'
                            : !isAttending
                            ? 'bg-slate-950/40 border-slate-800/60 opacity-70'
                            : person.paid
                            ? 'bg-emerald-950/20 border-emerald-500/30'
                            : 'bg-slate-950/90 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {/* 左側：波友名稱 + 即時出席率/飛機次數/飛機率 Badges */}
                        <div className="flex items-start sm:items-center justify-between lg:justify-start gap-3">
                          <div className="flex items-start sm:items-center gap-2.5">
                            <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                              isBailed ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isBailed ? '✈️' : index + 1}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`font-bold text-sm sm:text-base ${
                                  isAttending ? 'text-white' : isBailed ? 'text-rose-300' : 'text-slate-400 line-through'
                                }`}>
                                  {person.name}
                                </span>
                                {person.isGuest && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold">
                                    街客
                                  </span>
                                )}
                                {isBailed && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-extrabold">
                                    今場放飛機
                                  </span>
                                )}
                              </div>

                              {/* 即時更新的個人數據徽章列 */}
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-emerald-400 font-semibold">
                                  出席率 {pStats.attendanceRate}% ({pStats.attendedCount}/{pStats.totalSessions})
                                </span>
                                <span className={`text-[11px] px-2 py-0.5 rounded-md border font-semibold flex items-center gap-1 ${
                                  pStats.bailCount > 0
                                    ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}>
                                  <span>✈️ 飛機 {pStats.bailCount}次</span>
                                  <span className="opacity-75">({pStats.bailRate}%)</span>
                                </span>
                                {isChargeable && (
                                  <span className="text-[11px] text-slate-400 ml-0.5">
                                    應夾：<strong className="text-orange-400">HK${stats.feePerPerson}</strong>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 刪除按鈕 (手機版靠右) */}
                          <button
                            onClick={() => removeParticipant(person.id)}
                            className="lg:hidden text-slate-600 hover:text-rose-400 p-1"
                            title="從本場移除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* 右側：出席/放飛機/請假/待定按鈕組 + 夾錢狀態與付款方式切換 */}
                        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/60">
                          {/* 狀態四選一：出席 | 放飛機 | 待定 | 請假 */}
                          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                            <button
                              onClick={() => toggleAttendanceStatus(person.id, 'in')}
                              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                                person.status === 'in'
                                  ? 'bg-orange-600 text-white shadow'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              出席
                            </button>
                            <button
                              onClick={() => toggleAttendanceStatus(person.id, 'bail')}
                              className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 transition-all ${
                                person.status === 'bail'
                                  ? 'bg-rose-600 text-white shadow'
                                  : 'text-rose-400/80 hover:text-rose-300'
                              }`}
                              title="標記為臨時放飛機 (No-Show)"
                            >
                              <span>✈️放飛機</span>
                            </button>
                            <button
                              onClick={() => toggleAttendanceStatus(person.id, 'maybe')}
                              className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                                person.status === 'maybe'
                                  ? 'bg-amber-600 text-white shadow'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              待定
                            </button>
                            <button
                              onClick={() => toggleAttendanceStatus(person.id, 'out')}
                              className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                                person.status === 'out'
                                  ? 'bg-slate-700 text-slate-200'
                                  : 'text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              請假
                            </button>
                          </div>

                          {/* 夾錢狀態與付款方式（出席者 或 需罰夾錢的放飛機者） */}
                          {isChargeable && (
                            <div className="flex items-center gap-1.5">
                              {/* 付款方式選擇 */}
                              <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800">
                                {['PayMe', 'FPS', 'Cash'].map(method => (
                                  <button
                                    key={method}
                                    onClick={() => changePaymentMethod(person.id, method)}
                                    className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                                      person.paid && person.paymentMethod === method
                                        ? method === 'PayMe'
                                          ? 'bg-rose-600 text-white'
                                          : method === 'FPS'
                                          ? 'bg-sky-600 text-white'
                                          : 'bg-emerald-600 text-white'
                                        : 'text-slate-400 hover:text-slate-200'
                                    }`}
                                  >
                                    {method === 'Cash' ? '現金' : method}
                                  </button>
                                ))}
                              </div>

                              {/* 主夾錢切換大掣 */}
                              <button
                                onClick={() => togglePaidStatus(person.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-sm ${
                                  person.paid
                                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                                    : 'bg-slate-800 text-amber-400 border border-amber-500/40 hover:bg-amber-500/10'
                                }`}
                              >
                                {person.paid ? (
                                  <>
                                    <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                                    <span>已夾 ${stats.feePerPerson}</span>
                                  </>
                                ) : (
                                  <>
                                    <DollarSign className="w-4 h-4" />
                                    <span>未夾錢</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}

                          {/* 桌面版刪除按鈕 */}
                          <button
                            onClick={() => removeParticipant(person.id)}
                            className="hidden lg:block text-slate-600 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                            title="從本場移除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* ===== TAB 2: 數據統計 / 飛機榜 (Real-Time Attendance & Bail Leaderboard) ===== */}
        {activeTab === 'stats' && (
          <div className="space-y-4">
            {/* 頂部全隊總覽卡片 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-rose-950/60 to-slate-900 border border-rose-500/40 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-xs font-bold text-rose-300">
                  <span>👑 頭號飛機王 (King of Bail)</span>
                  <Plane className="w-4 h-4 text-rose-400" />
                </div>
                {(() => {
                  const topBailer = [...Object.values(playerStatsMap)].sort((a, b) => b.bailCount - a.bailCount || b.bailRate - a.bailRate)[0];
                  return topBailer && topBailer.bailCount > 0 ? (
                    <div className="mt-2">
                      <div className="text-xl font-black text-white flex items-center gap-2">
                        <span>{topBailer.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          飛機率 {topBailer.bailRate}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        累積放飛機 <strong className="text-rose-400">{topBailer.bailCount} 次</strong>（共報名 {topBailer.committedSessions} 場）
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-sm text-slate-400">暫時無人放飛機 🎉</div>
                  );
                })()}
              </div>

              <div className="bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span>🔥 週四鐵腳王 (最高出席率)</span>
                  <Trophy className="w-4 h-4 text-emerald-400" />
                </div>
                {(() => {
                  const topIronMan = [...Object.values(playerStatsMap)].sort((a, b) => b.attendedCount - a.attendedCount || b.attendanceRate - a.attendanceRate)[0];
                  return topIronMan && topIronMan.attendedCount > 0 ? (
                    <div className="mt-2">
                      <div className="text-xl font-black text-white flex items-center gap-2">
                        <span>{topIronMan.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          出席率 {topIronMan.attendanceRate}%
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        累積出席 <strong className="text-emerald-400">{topIronMan.attendedCount} 場</strong> / 總場次 {topIronMan.totalSessions} 場
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-sm text-slate-400">暫無出席紀錄</div>
                  );
                })()}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between text-xs font-bold text-orange-300">
                  <span>📊 歷史總場次與整體飛機率</span>
                  <BarChart3 className="w-4 h-4 text-orange-400" />
                </div>
                <div className="mt-2">
                  <div className="text-xl font-black text-white">
                    共 {sessions.length} 場聚會紀錄
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    總出席 {globalSummary.totalAttendances} 人次・總飛機 <strong className="text-rose-400">{globalSummary.totalBails} 次 ({globalSummary.overallBailRate}%)</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 詳細排行榜面板 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-orange-500" />
                    <span>波友出席率・飛機次數・飛機率排行榜</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    出席率 = 出席場數 ÷ 總場數 ｜ 飛機率 = 放飛機次數 ÷ (出席 + 放飛機次數)
                  </p>
                </div>

                {/* 排序切換器 */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start">
                  {[
                    { id: 'bail_count', label: '✈️ 飛機次數' },
                    { id: 'bail_rate', label: '📈 飛機率 %' },
                    { id: 'attendance_rate', label: '🏀 出席率 %' },
                    { id: 'unpaid', label: '💰 尚欠場費' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setStatsSortBy(opt.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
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

              {/* 波友數據列表 */}
              <div className="space-y-2.5">
                {sortedLeaderboard.map((p, idx) => (
                  <div
                    key={p.key}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                        idx === 0 && (statsSortBy === 'bail_count' || statsSortBy === 'bail_rate') && p.bailCount > 0
                          ? 'bg-rose-600 text-white shadow shadow-rose-600/30'
                          : idx === 0 && statsSortBy === 'attendance_rate'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {idx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm sm:text-base">{p.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold">
                            {p.position}
                          </span>
                          {p.bailCount >= 2 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-extrabold">
                              ⚠️ 慣性飛機師
                            </span>
                          )}
                          {p.attendanceRate >= 85 && p.bailCount === 0 && p.attendedCount >= 2 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-extrabold">
                              💪 零飛機鐵腳
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          總場數：{p.totalSessions} 場（出席 {p.attendedCount}・放飛機 {p.bailCount}・請假 {p.excusedCount}）
                        </div>
                      </div>
                    </div>

                    {/* 右側三大指標：出席率、飛機次數、飛機率 + 欠費狀態 */}
                    <div className="grid grid-cols-4 sm:flex sm:items-center gap-2 sm:gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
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

                      <div className={`px-2.5 py-1.5 rounded-lg border text-center min-w-[78px] ${
                        p.unpaidAmount > 0 ? 'bg-amber-950/40 border-amber-500/40' : 'bg-slate-900 border-slate-800'
                      }`}>
                        <div className="text-[10px] text-slate-400">尚欠場費</div>
                        <div className={`text-sm font-black ${p.unpaidAmount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                          ${p.unpaidAmount}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== TAB 3: 常用波友名單庫 (Roster Management) ===== */}
        {activeTab === 'roster' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-orange-500" />
                  <span>週四籃球常規波友庫 ({roster.length}人)</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  標記為「常規班底」嘅波友，每次開新星期四場次時都會自動加入名單！
                </p>
              </div>
            </div>

            {/* 新增波友表單 */}
            <form onSubmit={handleAddRosterPlayer} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                placeholder="輸入波友名稱 / 花名..."
                value={newRosterPlayer.name}
                onChange={(e) => setNewRosterPlayer({ ...newRosterPlayer, name: e.target.value })}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <select
                  value={newRosterPlayer.position}
                  onChange={(e) => setNewRosterPlayer({ ...newRosterPlayer, position: e.target.value })}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                >
                  <option value="PG">PG 控球後衛</option>
                  <option value="SG">SG 得分後衛</option>
                  <option value="SF">SF 小前鋒</option>
                  <option value="PF">PF 大前鋒</option>
                  <option value="C">C 中鋒</option>
                </select>

                <label className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newRosterPlayer.isRegular}
                    onChange={(e) => setNewRosterPlayer({ ...newRosterPlayer, isRegular: e.target.checked })}
                    className="accent-orange-500"
                  />
                  <span>常規班底</span>
                </label>

                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>新增</span>
                </button>
              </div>
            </form>

            {/* 波友庫列表 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roster.map((player) => (
                <div
                  key={player.id}
                  className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 font-black text-xs flex items-center justify-center">
                      {player.position}
                    </span>
                    <div>
                      <div className="font-bold text-sm text-white">{player.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {player.isRegular ? '⭐ 週四固定班底' : '替補 / 不定期出席'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleRosterRegular(player.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                        player.isRegular
                          ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {player.isRegular ? '常規' : '設為常規'}
                    </button>
                    <button
                      onClick={() => addFromRosterToSession(player)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200"
                      title="加入當前場次"
                    >
                      +加入今場
                    </button>
                    <button
                      onClick={() => deleteRosterPlayer(player.id)}
                      className="p-1.5 text-slate-600 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== TAB 4: 歷次紀錄與公數統計 (History & Pool) ===== */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                    <span>過往週四聚會紀錄 & 公數基金</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    查看所有星期四波局嘅場租收支、出席人數及公數結餘
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConfirmResetModal(true)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>重設範例數據</span>
                  </button>
                </div>
              </div>

              {/* 重設確認框 (避免使用 alert/confirm) */}
              {confirmResetModal && (
                <div className="my-4 p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-rose-200">
                    確定要還原為預設範例數據嗎？你目前自訂嘅場次紀錄將會被覆蓋。
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setConfirmResetModal(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
                    >
                      取消
                    </button>
                    <button
                      onClick={resetAllData}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                    >
                      確定還原
                    </button>
                  </div>
                </div>
              )}

              {/* 場次列表總覽 */}
              <div className="mt-4 space-y-3">
                {sessions.map((s) => {
                  const sFin = calculateSessionFinancials(s);
                  const diff = sFin.collectedAmount - sFin.totalCost;

                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        setActiveSessionId(s.id);
                        setActiveTab('dashboard');
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        s.id === activeSession?.id
                          ? 'bg-orange-950/20 border-orange-500/50'
                          : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-orange-400">{formatHKDate(s.date)}</span>
                          <span className="text-xs text-slate-500">{s.time}</span>
                        </div>
                        <div className="text-base font-bold text-white mt-0.5">{s.location}</div>
                        <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                          <span>總支出：${sFin.totalCost}</span>
                          <span>・每人夾：${sFin.feePerPerson}</span>
                          <span>・出席：{sFin.inCount}人</span>
                          {sFin.bailCount > 0 && (
                            <span className="text-rose-400 font-bold">・✈️放飛機：{sFin.bailCount}人</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-slate-800 pt-2 sm:pt-0">
                        <div className="text-right">
                          <div className="text-xs text-slate-400">已收 / 狀態</div>
                          <div className="text-sm font-extrabold text-emerald-400">
                            ${sFin.collectedAmount} ({sFin.paidCount}/{sFin.chargeableCount}人已夾)
                          </div>
                          <div className={`text-[11px] ${diff >= 0 ? 'text-slate-400' : 'text-amber-400'}`}>
                            {diff >= 0 ? `公數盈餘 +$${diff}` : `尚欠場租 $${Math.abs(diff)}`}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 底部固定手機導航列 (Bottom Navigation Bar) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 border-t border-slate-800 backdrop-blur-lg">
        <div className="max-w-4xl mx-auto grid grid-cols-4 px-2 py-1.5">
          {[
            { id: 'dashboard', label: '點名夾錢', icon: CheckCircle2, badge: stats?.unpaidCount > 0 ? stats.unpaidCount : null },
            { id: 'stats', label: '飛機榜/出席率', icon: Plane, badge: globalSummary.totalBails > 0 ? `✈️${globalSummary.totalBails}` : null },
            { id: 'roster', label: '常規波友庫', icon: Users },
            { id: 'history', label: '場次/公數', icon: Calendar },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl relative transition-all ${
                  isActive ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-3.5 bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
