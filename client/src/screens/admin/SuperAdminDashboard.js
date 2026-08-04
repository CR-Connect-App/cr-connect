import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const SuperAdminDashboard = ({ defaultTab = 'hierarchy' }) => {
  const { colors, isDarkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Top mode: 'hierarchy' | 'announcements' | 'overview'
  const [mainTab, setMainTab] = useState(defaultTab);

  useEffect(() => {
    if (defaultTab) setMainTab(defaultTab);
  }, [defaultTab]);

  // Hierarchy Selection State
  const [selectedCollegeId, setSelectedCollegeId] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState(null);

  // Modals
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDivisionModal, setShowDivisionModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [assigningRep, setAssigningRep] = useState(null); // { divisionId, role }

  // Form states
  const [newCollege, setNewCollege] = useState({ name: '', code: '', city: '', state: '' });
  const [newBranch, setNewBranch] = useState({ collegeId: '', name: '', code: '', durationYears: 4 });
  const [newDivision, setNewDivision] = useState({ collegeId: '', branchId: '', name: '', semester: 4, academicYear: '2025-2026' });
  const [newSubject, setNewSubject] = useState({ name: '', code: '', semester: 4, facultyName: '', totalUnits: 5 });
  const [targetPromoteSemester, setTargetPromoteSemester] = useState(5);
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    dob: '',
    gender: 'male',
    semester: 4,
  });

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    category: 'general',
    divisionId: '',
    isPinned: false,
    isEmergency: false,
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, collegesRes, branchesRes, divisionsRes, subjectsRes, studentsRes, annRes] = await Promise.all([
        api.get('/admin/stats').catch(() => ({ data: { success: false } })),
        api.get('/admin/colleges').catch(() => ({ data: { success: false } })),
        api.get('/admin/branches').catch(() => ({ data: { success: false } })),
        api.get('/admin/divisions').catch(() => ({ data: { success: false } })),
        api.get('/admin/subjects').catch(() => ({ data: { success: false } })),
        api.get('/admin/students').catch(() => ({ data: { success: false } })),
        api.get('/announcements').catch(() => ({ data: { success: false } })),
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);

      let fetchedColleges = [];
      let fetchedBranches = [];
      let fetchedDivisions = [];

      if (collegesRes.data?.success && collegesRes.data.colleges) {
        fetchedColleges = collegesRes.data.colleges;
        setColleges(fetchedColleges);
      }
      if (branchesRes.data?.success && branchesRes.data.branches) {
        fetchedBranches = branchesRes.data.branches;
        setBranches(fetchedBranches);
      }
      if (divisionsRes.data?.success && divisionsRes.data.divisions) {
        fetchedDivisions = divisionsRes.data.divisions;
        setDivisions(fetchedDivisions);
      }
      if (subjectsRes.data?.success && subjectsRes.data.subjects) {
        setSubjects(subjectsRes.data.subjects);
      }
      if (studentsRes.data?.success && studentsRes.data.students) {
        setStudents(studentsRes.data.students);
      }
      if (annRes.data?.success && annRes.data.announcements) {
        setAnnouncements(annRes.data.announcements);
      }

      // Automatically maintain selection if not yet selected
      if (fetchedColleges.length > 0) {
        setSelectedCollegeId((prev) => prev || fetchedColleges[0]._id);
        const colId = selectedCollegeId || fetchedColleges[0]._id;
        const validBranches = fetchedBranches.filter((b) => (b.collegeId?._id || b.collegeId) === colId);
        if (validBranches.length > 0) {
          setSelectedBranchId((prev) => prev || validBranches[0]._id);
          const brId = selectedBranchId || validBranches[0]._id;
          const validDivs = fetchedDivisions.filter((d) => (d.branchId?._id || d.branchId) === brId);
          if (validDivs.length > 0) {
            setSelectedDivisionId((prev) => prev || validDivs[0]._id);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filtered lists for hierarchical flow
  const filteredBranches = branches.filter((b) => (b.collegeId?._id || b.collegeId) === selectedCollegeId);
  const filteredDivisions = divisions.filter((d) => (d.branchId?._id || d.branchId) === selectedBranchId);
  const currentDivision = divisions.find((d) => d._id === selectedDivisionId);
  const divisionStudents = students.filter((s) => (s.divisionId?._id || s.divisionId) === selectedDivisionId);
  const semesterSubjects = subjects.filter(
    (subj) =>
      (subj.branchId?._id || subj.branchId) === selectedBranchId &&
      Number(subj.semester) === Number(currentDivision?.semester || 4)
  );

  // College Creation
  const handleCreateCollege = async () => {
    if (!newCollege.name || !newCollege.code) {
      Alert.alert('Required', 'Please provide College Name and Code');
      return;
    }
    try {
      const res = await api.post('/admin/colleges', newCollege);
      if (res.data.success) {
        setShowCollegeModal(false);
        setNewCollege({ name: '', code: '', city: '', state: '' });
        setSelectedCollegeId(res.data.college._id);
        fetchAdminData();
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create college');
    }
  };

  // Delete College
  const handleDeleteCollege = async (collegeId) => {
    Alert.alert('Delete College', 'Are you sure you want to delete this college and its associated branches?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/colleges/${collegeId}`);
            setSelectedCollegeId(null);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete college');
          }
        },
      },
    ]);
  };

  // Branch Creation
  const handleCreateBranch = async () => {
    if (!selectedCollegeId) {
      Alert.alert('Selection Error', 'Please select a college first');
      return;
    }
    if (!newBranch.name || !newBranch.code) {
      Alert.alert('Required', 'Please provide Branch Name and Code');
      return;
    }
    try {
      const res = await api.post('/admin/branches', {
        ...newBranch,
        collegeId: selectedCollegeId,
      });
      if (res.data.success) {
        setShowBranchModal(false);
        setNewBranch({ collegeId: selectedCollegeId, name: '', code: '', durationYears: 4 });
        setSelectedBranchId(res.data.branch._id);
        fetchAdminData();
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create branch');
    }
  };

  // Delete Branch
  const handleDeleteBranch = async (branchId) => {
    Alert.alert('Delete Branch', 'Are you sure you want to delete this branch?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/branches/${branchId}`);
            setSelectedBranchId(null);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete branch');
          }
        },
      },
    ]);
  };

  // Division Creation
  const handleCreateDivision = async () => {
    if (!selectedCollegeId || !selectedBranchId) {
      Alert.alert('Selection Error', 'Please select a College and Branch first');
      return;
    }
    if (!newDivision.name) {
      Alert.alert('Required', 'Please provide Division Name (e.g. A, B, C)');
      return;
    }
    try {
      const res = await api.post('/admin/divisions', {
        ...newDivision,
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
      });
      if (res.data.success) {
        setShowDivisionModal(false);
        setNewDivision({
          collegeId: selectedCollegeId,
          branchId: selectedBranchId,
          name: '',
          semester: 4,
          academicYear: '2025-2026',
        });
        setSelectedDivisionId(res.data.division._id);
        fetchAdminData();
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to create division');
    }
  };

  // Delete Division
  const handleDeleteDivision = async (divisionId) => {
    Alert.alert('Delete Division', 'Are you sure you want to delete this division?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/divisions/${divisionId}`);
            setSelectedDivisionId(null);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete division');
          }
        },
      },
    ]);
  };

  // Subject Creation
  const handleCreateSubject = async () => {
    if (!selectedBranchId) {
      Alert.alert('Selection Error', 'Please select a Branch first');
      return;
    }
    if (!newSubject.name || !newSubject.code) {
      Alert.alert('Required', 'Subject Name and Subject Code (e.g. DBMS, ADS) are required');
      return;
    }
    try {
      const res = await api.post('/admin/subjects', {
        ...newSubject,
        branchId: selectedBranchId,
        semester: currentDivision?.semester || newSubject.semester || 4,
      });
      if (res.data.success) {
        setShowSubjectModal(false);
        setNewSubject({
          name: '',
          code: '',
          semester: currentDivision?.semester || 4,
          facultyName: '',
          totalUnits: 5,
        });
        fetchAdminData();
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to add subject');
    }
  };

  // Delete Subject
  const handleDeleteSubject = async (subjectId) => {
    Alert.alert('Delete Subject', 'Are you sure you want to delete this subject?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/subjects/${subjectId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete subject');
          }
        },
      },
    ]);
  };

  // Student Creation inside current division
  const handleCreateStudent = async () => {
    if (!selectedCollegeId || !selectedBranchId || !selectedDivisionId) {
      Alert.alert('Selection Error', 'Please select College, Branch, and Division first');
      return;
    }
    if (!newStudent.name || !newStudent.rollNo) {
      Alert.alert('Required', 'Student Name and Roll Number are required');
      return;
    }
    try {
      const res = await api.post('/admin/students', {
        ...newStudent,
        collegeId: selectedCollegeId,
        branchId: selectedBranchId,
        divisionId: selectedDivisionId,
        semester: currentDivision?.semester || newStudent.semester || 4,
      });
      if (res.data.success) {
        setShowStudentModal(false);
        setNewStudent({
          name: '',
          rollNo: '',
          dob: '',
          gender: 'male',
          semester: currentDivision?.semester || 4,
        });
        fetchAdminData();
        Alert.alert('Success', `Student added successfully! Default password is ${res.data.student?.rollNo || 'Roll Number'}`);
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to add student');
    }
  };

  // Representative Assignment (CR or LR)
  const handleAssignRep = async (divisionId, userId, roleType) => {
    try {
      const res = await api.post('/admin/assign-rep', {
        divisionId,
        userId,
        roleType,
      });
      if (res.data.success) {
        setAssigningRep(null);
        fetchAdminData();
        Alert.alert('Success', res.data.message || `${roleType.toUpperCase()} assigned successfully`);
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to assign representative');
    }
  };

  // Representative Removal
  const handleRemoveRep = async (divisionId, roleType) => {
    try {
      const res = await api.post('/admin/remove-rep', {
        divisionId,
        roleType,
      });
      if (res.data.success) {
        fetchAdminData();
        Alert.alert('Success', `${roleType.toUpperCase()} removed`);
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to remove representative');
    }
  };

  // Reset Student Password back to Roll Number
  const handleResetPassword = async (studentId) => {
    try {
      const res = await api.post(`/admin/students/${studentId}/reset-password`);
      if (res.data.success) {
        Alert.alert('Success', res.data.message || 'Password reset to default Roll Number');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to reset password');
    }
  };

  // Delete Student
  const handleDeleteStudent = async (studentId) => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this student?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/admin/students/${studentId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete student');
          }
        },
      },
    ]);
  };

  // Promote Division Semester
  const handlePromoteSemester = async () => {
    if (!selectedDivisionId || !targetPromoteSemester) return;
    try {
      const res = await api.post('/admin/divisions/promote', {
        divisionId: selectedDivisionId,
        targetSemester: targetPromoteSemester,
      });
      if (res.data.success) {
        setShowPromoteModal(false);
        fetchAdminData();
        Alert.alert('Semester Promoted', res.data.message || 'Division and students promoted successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to promote semester');
    }
  };

  // Create Announcement
  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) {
      Alert.alert('Required', 'Please enter Announcement Title and Content');
      return;
    }
    try {
      const res = await api.post('/announcements', {
        ...newAnnouncement,
        divisionId: newAnnouncement.divisionId || selectedDivisionId || undefined,
      });
      if (res.data.success) {
        setShowAnnouncementModal(false);
        setNewAnnouncement({
          title: '',
          content: '',
          category: 'general',
          divisionId: '',
          isPinned: false,
          isEmergency: false,
        });
        fetchAdminData();
        Alert.alert('Success', 'Announcement posted successfully');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to post announcement');
    }
  };

  // Delete Announcement
  const handleDeleteAnnouncement = async (annId) => {
    Alert.alert('Delete Announcement', 'Are you sure you want to delete this announcement?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/announcements/${annId}`);
            fetchAdminData();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete');
          }
        },
      },
    ]);
  };

  // Toggle Pin Announcement
  const handleTogglePinAnnouncement = async (annId) => {
    try {
      await api.put(`/announcements/${annId}/pin`);
      fetchAdminData();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to pin/unpin');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.adminPrimary} />
        <Text style={styles.loadingText}>Loading Super Admin Console...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Header Banner */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>⚡ Super Admin Console</Text>
          <Text style={styles.headerSub}>Platform Hierarchy, Classes, CR/LR & Announcements</Text>
        </View>
        <RoleBadge role="superadmin" />
      </View>

      {/* Main Mode Switcher */}
      <View style={styles.mainTabs}>
        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'hierarchy' && styles.mainTabBtnActive]}
          onPress={() => setMainTab('hierarchy')}
        >
          <Ionicons
            name="git-network-outline"
            size={18}
            color={mainTab === 'hierarchy' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, mainTab === 'hierarchy' && styles.mainTabBtnTextActive]}>
            Classes & Hierarchy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'announcements' && styles.mainTabBtnActive]}
          onPress={() => setMainTab('announcements')}
        >
          <Ionicons
            name="megaphone-outline"
            size={18}
            color={mainTab === 'announcements' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, mainTab === 'announcements' && styles.mainTabBtnTextActive]}>
            Announcements
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mainTabBtn, mainTab === 'overview' && styles.mainTabBtnActive]}
          onPress={() => setMainTab('overview')}
        >
          <Ionicons
            name="bar-chart-outline"
            size={18}
            color={mainTab === 'overview' ? '#FFF' : colors.textSecondary}
          />
          <Text style={[styles.mainTabBtnText, mainTab === 'overview' && styles.mainTabBtnTextActive]}>
            Stats & Analytics
          </Text>
        </TouchableOpacity>
      </View>

      {/* ============================================================ */}
      {/* TAB 1: ACADEMIC HIERARCHY SELECTOR & CLASS CONSOLE           */}
      {/* ============================================================ */}
      {mainTab === 'hierarchy' && (
        <View>
          {/* STEP 1: SELECT COLLEGE */}
          <View style={styles.hierarchySection}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.stepTitleRow}>
                <View style={[styles.stepNumberBadge, { backgroundColor: '#10B981' }]}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.sectionTitle}>SELECT COLLEGE ({colleges.length})</Text>
              </View>
              <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowCollegeModal(true)}>
                <Ionicons name="add" size={16} color="#FFF" />
                <Text style={styles.addSmallBtnText}>+ College</Text>
              </TouchableOpacity>
            </View>

            {colleges.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Text style={styles.emptyText}>No colleges registered yet. Tap "+ College" above.</Text>
              </GlassCard>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {colleges.map((c) => {
                  const isSelected = selectedCollegeId === c._id;
                  return (
                    <TouchableOpacity
                      key={c._id}
                      style={[styles.hierarchyChip, isSelected && styles.hierarchyChipActiveEmerald]}
                      onPress={() => {
                        setSelectedCollegeId(c._id);
                        const vBranches = branches.filter((b) => (b.collegeId?._id || b.collegeId) === c._id);
                        if (vBranches.length > 0) {
                          setSelectedBranchId(vBranches[0]._id);
                          const vDivs = divisions.filter((d) => (d.branchId?._id || d.branchId) === vBranches[0]._id);
                          setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                        } else {
                          setSelectedBranchId(null);
                          setSelectedDivisionId(null);
                        }
                      }}
                    >
                      <Ionicons
                        name="school"
                        size={18}
                        color={isSelected ? '#FFF' : '#10B981'}
                        style={{ marginRight: 6 }}
                      />
                      <View>
                        <Text style={[styles.hierarchyChipTitle, isSelected && styles.hierarchyChipTitleActive]}>
                          {c.name}
                        </Text>
                        <Text style={styles.hierarchyChipSub}>
                          {c.code} {c.city ? `• ${c.city}` : ''}
                        </Text>
                      </View>
                      {isSelected && (
                        <TouchableOpacity
                          style={{ marginLeft: 8 }}
                          onPress={() => handleDeleteCollege(c._id)}
                        >
                          <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* STEP 2: SELECT BRANCH */}
          {selectedCollegeId && (
            <View style={styles.hierarchySection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.stepTitleRow}>
                  <View style={[styles.stepNumberBadge, { backgroundColor: '#3B82F6' }]}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <Text style={styles.sectionTitle}>SELECT BRANCH / DEPT ({filteredBranches.length})</Text>
                </View>
                <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowBranchModal(true)}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Branch</Text>
                </TouchableOpacity>
              </View>

              {filteredBranches.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No branches in this college yet. Tap "+ Branch" to create one.</Text>
                </GlassCard>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                  {filteredBranches.map((b) => {
                    const isSelected = selectedBranchId === b._id;
                    return (
                      <TouchableOpacity
                        key={b._id}
                        style={[styles.hierarchyChip, isSelected && styles.hierarchyChipActiveBlue]}
                        onPress={() => {
                          setSelectedBranchId(b._id);
                          const vDivs = divisions.filter((d) => (d.branchId?._id || d.branchId) === b._id);
                          setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                        }}
                      >
                        <Ionicons
                          name="git-network"
                          size={18}
                          color={isSelected ? '#FFF' : '#3B82F6'}
                          style={{ marginRight: 6 }}
                        />
                        <View>
                          <Text style={[styles.hierarchyChipTitle, isSelected && styles.hierarchyChipTitleActive]}>
                            {b.name}
                          </Text>
                          <Text style={styles.hierarchyChipSub}>
                            {b.code} • {b.durationYears || 4} Yrs
                          </Text>
                        </View>
                        {isSelected && (
                          <TouchableOpacity
                            style={{ marginLeft: 8 }}
                            onPress={() => handleDeleteBranch(b._id)}
                          >
                            <Ionicons name="trash-outline" size={14} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}

          {/* STEP 3: SELECT DIVISION / CLASS */}
          {selectedBranchId && (
            <View style={styles.hierarchySection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.stepTitleRow}>
                  <View style={[styles.stepNumberBadge, { backgroundColor: '#8B5CF6' }]}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <Text style={styles.sectionTitle}>SELECT DIVISION / CLASS ({filteredDivisions.length})</Text>
                </View>
                <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowDivisionModal(true)}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Division</Text>
                </TouchableOpacity>
              </View>

              {filteredDivisions.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={styles.emptyText}>No divisions created in this branch yet. Tap "+ Division" to create one.</Text>
                </GlassCard>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                  {filteredDivisions.map((d) => {
                    const isSelected = selectedDivisionId === d._id;
                    return (
                      <TouchableOpacity
                        key={d._id}
                        style={[styles.hierarchyChip, isSelected && styles.hierarchyChipActivePurple]}
                        onPress={() => setSelectedDivisionId(d._id)}
                      >
                        <Ionicons
                          name="grid"
                          size={18}
                          color={isSelected ? '#FFF' : '#8B5CF6'}
                          style={{ marginRight: 6 }}
                        />
                        <View>
                          <Text style={[styles.hierarchyChipTitle, isSelected && styles.hierarchyChipTitleActive]}>
                            Division {d.name}
                          </Text>
                          <Text style={styles.hierarchyChipSub}>
                            Sem {d.semester} • {d.academicYear}
                          </Text>
                        </View>
                        {isSelected && (
                          <TouchableOpacity
                            style={{ marginLeft: 8 }}
                            onPress={() => handleDeleteDivision(d._id)}
                          >
                            <Ionicons name="trash-outline" size={14} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}

          {/* STEP 4: DIVISION CONSOLE (CR, LR, SUBJECTS & STUDENTS) */}
          {selectedDivisionId && currentDivision ? (
            <View style={styles.divisionConsoleContainer}>
              {/* Active Class Header */}
              <GlassCard style={styles.divisionConsoleHeader}>
                <View style={styles.divisionHeaderInfo}>
                  <Text style={styles.divisionConsoleTitle}>
                    {currentDivision.branchId?.name || 'Branch'} — Division {currentDivision.name}
                  </Text>
                  <Text style={styles.divisionConsoleSubtitle}>
                    Semester {currentDivision.semester} • Academic Year {currentDivision.academicYear}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.promotePill}
                  onPress={() => {
                    setTargetPromoteSemester(Number(currentDivision.semester) + 1);
                    setShowPromoteModal(true);
                  }}
                >
                  <Ionicons name="trending-up" size={14} color="#10B981" />
                  <Text style={styles.promotePillText}>Promote Sem</Text>
                </TouchableOpacity>
              </GlassCard>

              {/* 👑 CR & LR LEADERSHIP SECTION */}
              <Text style={styles.subSectionTitle}>👑 CLASS & LADIES REPRESENTATIVES (CR & LR)</Text>
              <View style={styles.repsContainer}>
                {/* CR Card */}
                <GlassCard style={[styles.repCard, { borderColor: 'rgba(245, 158, 11, 0.4)' }]}>
                  <View style={styles.repCardHeader}>
                    <View style={styles.repTitleRow}>
                      <Ionicons name="ribbon" size={20} color="#F59E0B" />
                      <Text style={styles.repRoleTitle}>Class Representative (CR)</Text>
                    </View>
                    {currentDivision.crId && (
                      <TouchableOpacity onPress={() => handleRemoveRep(currentDivision._id, 'cr')}>
                        <Text style={styles.removeRepText}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {currentDivision.crId ? (
                    <View style={styles.repAssignedBox}>
                      <View style={styles.repAvatarCircle}>
                        <Text style={styles.repAvatarText}>
                          {currentDivision.crId.name ? currentDivision.crId.name[0].toUpperCase() : 'C'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.repAssignedName}>{currentDivision.crId.name}</Text>
                        <Text style={styles.repAssignedMeta}>Roll: {currentDivision.crId.rollNo}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.changeRepBtn}
                        onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
                      >
                        <Text style={styles.changeRepBtnText}>Change</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.assignRepEmptyBtn}
                      onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
                    >
                      <Ionicons name="person-add" size={16} color="#F59E0B" />
                      <Text style={styles.assignRepEmptyBtnText}>+ Assign Class Representative (CR)</Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>

                {/* LR Card */}
                <GlassCard style={[styles.repCard, { borderColor: 'rgba(236, 72, 153, 0.4)' }]}>
                  <View style={styles.repCardHeader}>
                    <View style={styles.repTitleRow}>
                      <Ionicons name="heart" size={20} color="#EC4899" />
                      <Text style={[styles.repRoleTitle, { color: '#F472B6' }]}>
                        Ladies Representative (LR)
                      </Text>
                    </View>
                    {currentDivision.lrId && (
                      <TouchableOpacity onPress={() => handleRemoveRep(currentDivision._id, 'lr')}>
                        <Text style={styles.removeRepText}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {currentDivision.lrId ? (
                    <View style={styles.repAssignedBox}>
                      <View style={[styles.repAvatarCircle, { backgroundColor: '#EC4899' }]}>
                        <Text style={styles.repAvatarText}>
                          {currentDivision.lrId.name ? currentDivision.lrId.name[0].toUpperCase() : 'L'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.repAssignedName}>{currentDivision.lrId.name}</Text>
                        <Text style={styles.repAssignedMeta}>Roll: {currentDivision.lrId.rollNo}</Text>
                      </View>
                      <TouchableOpacity
                        style={[styles.changeRepBtn, { backgroundColor: 'rgba(236, 72, 153, 0.2)' }]}
                        onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                      >
                        <Text style={[styles.changeRepBtnText, { color: '#F472B6' }]}>Change</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.assignRepEmptyBtn, { borderColor: 'rgba(236, 72, 153, 0.4)' }]}
                      onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                    >
                      <Ionicons name="person-add" size={16} color="#EC4899" />
                      <Text style={[styles.assignRepEmptyBtnText, { color: '#F472B6' }]}>
                        + Assign Ladies Representative (LR)
                      </Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>
              </View>

              {/* 📚 SUBJECTS MANAGEMENT FOR THIS SEMESTER */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.subSectionTitle}>
                  📚 SUBJECTS FOR SEMESTER {currentDivision.semester} ({semesterSubjects.length})
                </Text>
                <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowSubjectModal(true)}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Subject</Text>
                </TouchableOpacity>
              </View>

              {semesterSubjects.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    No subjects added for Sem {currentDivision.semester} yet. (e.g. DBMS, ADS, Software Eng, Java). Tap "+ Subject" above.
                  </Text>
                </GlassCard>
              ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  {semesterSubjects.map((subj) => (
                    <GlassCard key={subj._id} style={styles.subjectCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.subjectCode}>{subj.code}</Text>
                        <Text style={styles.subjectName}>{subj.name}</Text>
                        {subj.facultyName ? (
                          <Text style={styles.subjectFaculty}>Prof. {subj.facultyName}</Text>
                        ) : null}
                      </View>
                      <TouchableOpacity onPress={() => handleDeleteSubject(subj._id)}>
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                      </TouchableOpacity>
                    </GlassCard>
                  ))}
                </View>
              )}

              {/* 👥 STUDENTS IN THIS CLASS */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.subSectionTitle}>
                  👥 STUDENT ROSTER ({divisionStudents.length})
                </Text>
                <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowStudentModal(true)}>
                  <Ionicons name="person-add" size={16} color="#FFF" />
                  <Text style={styles.addSmallBtnText}>+ Add Student</Text>
                </TouchableOpacity>
              </View>

              {divisionStudents.length === 0 ? (
                <GlassCard style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    No students added in this division yet. Tap "+ Add Student" to create student logins.
                  </Text>
                </GlassCard>
              ) : (
                divisionStudents.map((student) => (
                  <GlassCard key={student._id} style={styles.studentCard}>
                    <View style={styles.studentCardHeader}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={styles.studentName}>{student.name}</Text>
                          <Text style={styles.rollBadge}>{student.rollNo}</Text>
                        </View>
                        <Text style={styles.studentMeta}>
                          Default Pass: {student.rollNo} • Gender: {student.gender} • Sem {student.semester}
                        </Text>
                      </View>
                      <RoleBadge role={student.role} size="sm" />
                    </View>

                    {/* Student Quick Action Buttons */}
                    <View style={styles.studentActionsRow}>
                      {student.role !== 'cr' && (
                        <TouchableOpacity
                          style={styles.studentActionPill}
                          onPress={() => handleAssignRep(currentDivision._id, student._id, 'cr')}
                        >
                          <Ionicons name="ribbon" size={14} color="#F59E0B" />
                          <Text style={[styles.studentActionPillText, { color: '#F59E0B' }]}>Set CR</Text>
                        </TouchableOpacity>
                      )}

                      {student.role !== 'lr' && student.gender === 'female' && (
                        <TouchableOpacity
                          style={styles.studentActionPill}
                          onPress={() => handleAssignRep(currentDivision._id, student._id, 'lr')}
                        >
                          <Ionicons name="heart" size={14} color="#EC4899" />
                          <Text style={[styles.studentActionPillText, { color: '#EC4899' }]}>Set LR</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.studentActionPill}
                        onPress={() => handleResetPassword(student._id)}
                      >
                        <Ionicons name="key-outline" size={14} color="#3B82F6" />
                        <Text style={[styles.studentActionPillText, { color: '#3B82F6' }]}>Reset Pass</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.studentActionPill, { borderColor: 'rgba(239, 68, 68, 0.3)' }]}
                        onPress={() => handleDeleteStudent(student._id)}
                      >
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        <Text style={[styles.studentActionPillText, { color: '#EF4444' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                ))
              )}
            </View>
          ) : (
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Please select a Division above to manage its CR, LR, Subjects, and Student Roster.
              </Text>
            </GlassCard>
          )}
        </View>
      )}

      {/* ============================================================ */}
      {/* TAB 2: OFFICIAL ANNOUNCEMENTS MANAGEMENT                     */}
      {/* ============================================================ */}
      {mainTab === 'announcements' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>OFFICIAL ANNOUNCEMENTS ({announcements.length})</Text>
            <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowAnnouncementModal(true)}>
              <Ionicons name="add" size={16} color="#FFF" />
              <Text style={styles.addSmallBtnText}>+ Post Notice</Text>
            </TouchableOpacity>
          </View>

          {announcements.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyText}>No announcements posted yet. Tap "+ Post Notice" to broadcast one.</Text>
            </GlassCard>
          ) : (
            announcements.map((ann) => (
              <GlassCard key={ann._id} style={styles.announcementCard}>
                <View style={styles.announcementHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {ann.isEmergency && (
                        <View style={styles.emergencyTag}>
                          <Text style={styles.emergencyTagText}>EMERGENCY</Text>
                        </View>
                      )}
                      {ann.isPinned && (
                        <View style={styles.pinnedTag}>
                          <Ionicons name="pin" size={12} color="#F59E0B" />
                          <Text style={styles.pinnedTagText}>PINNED</Text>
                        </View>
                      )}
                      <Text style={styles.annCategoryPill}>{ann.category.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.annTitle}>{ann.title}</Text>
                  </View>
                </View>

                <Text style={styles.annContent}>{ann.content}</Text>

                <View style={styles.annFooter}>
                  <Text style={styles.annDate}>
                    🕒 {new Date(ann.createdAt).toLocaleDateString()} • {ann.divisionId?.name ? `Div ${ann.divisionId.name}` : 'All Divisions'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity onPress={() => handleTogglePinAnnouncement(ann._id)}>
                      <Ionicons
                        name={ann.isPinned ? 'pin' : 'pin-outline'}
                        size={18}
                        color={ann.isPinned ? '#F59E0B' : colors.textSecondary}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteAnnouncement(ann._id)}>
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </GlassCard>
            ))
          )}
        </View>
      )}

      {/* ============================================================ */}
      {/* TAB 3: OVERVIEW & SYSTEM STATS                               */}
      {/* ============================================================ */}
      {mainTab === 'overview' && (
        <View>
          <Text style={styles.sectionTitle}>SYSTEM OVERVIEW & ANALYTICS</Text>
          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard}>
              <Ionicons name="school" size={24} color="#10B981" />
              <Text style={styles.statNumber}>{stats?.colleges || colleges.length}</Text>
              <Text style={styles.statLabel}>Colleges</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="git-network" size={24} color="#3B82F6" />
              <Text style={styles.statNumber}>{stats?.branches || branches.length}</Text>
              <Text style={styles.statLabel}>Branches</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="grid" size={24} color="#8B5CF6" />
              <Text style={styles.statNumber}>{stats?.divisions || divisions.length}</Text>
              <Text style={styles.statLabel}>Divisions</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="book" size={24} color="#EC4899" />
              <Text style={styles.statNumber}>{subjects.length}</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="people" size={24} color="#06B6D4" />
              <Text style={styles.statNumber}>{stats?.students || students.length}</Text>
              <Text style={styles.statLabel}>Students</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="ribbon" size={24} color="#F59E0B" />
              <Text style={styles.statNumber}>{stats?.crs || 0}</Text>
              <Text style={styles.statLabel}>CRs</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="heart" size={24} color="#F472B6" />
              <Text style={styles.statNumber}>{stats?.lrs || 0}</Text>
              <Text style={styles.statLabel}>LRs</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="document-text" size={24} color="#10B981" />
              <Text style={styles.statNumber}>{stats?.notes || 0}</Text>
              <Text style={styles.statLabel}>Notes Uploaded</Text>
            </GlassCard>
          </View>
        </View>
      )}

      {/* ============================================================ */}
      {/* MODALS SECTION                                               */}
      {/* ============================================================ */}

      {/* MODAL: ASSIGN CR / LR */}
      <Modal visible={!!assigningRep} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Assign {assigningRep?.role === 'cr' ? 'Class Representative (CR)' : 'Ladies Representative (LR)'}
            </Text>
            <Text style={styles.modalSub}>
              Select a student from Division {currentDivision?.name}:
            </Text>

            <ScrollView style={{ maxHeight: 300, marginVertical: 12 }}>
              {divisionStudents
                .filter((s) => assigningRep?.role !== 'lr' || s.gender === 'female')
                .map((student) => (
                  <TouchableOpacity
                    key={student._id}
                    style={styles.studentSelectRow}
                    onPress={() => handleAssignRep(assigningRep.divisionId, student._id, assigningRep.role)}
                  >
                    <View>
                      <Text style={styles.studentSelectName}>{student.name}</Text>
                      <Text style={styles.studentSelectMeta}>
                        Roll: {student.rollNo} • Gender: {student.gender}
                      </Text>
                    </View>
                    <Ionicons name="checkmark-circle-outline" size={24} color={colors.adminPrimary} />
                  </TouchableOpacity>
                ))}
              {divisionStudents.filter((s) => assigningRep?.role !== 'lr' || s.gender === 'female').length === 0 && (
                <Text style={[styles.emptyText, { marginVertical: 20 }]}>
                  {assigningRep?.role === 'lr'
                    ? 'No female students found in this division to assign as LR. Please add female students first.'
                    : 'No students found in this division. Please add students first.'}
                </Text>
              )}
            </ScrollView>

            <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setAssigningRep(null)}>
              <Text style={styles.cancelModalText}>Cancel</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: ADD COLLEGE */}
      <Modal visible={showCollegeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add New College</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="College Name (e.g. DY Patil, PCCOE, MIT-WPU)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.name}
              onChangeText={(t) => setNewCollege({ ...newCollege, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Code (e.g. DYPCOE, PCCOE)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.code}
              onChangeText={(t) => setNewCollege({ ...newCollege, code: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="City (e.g. Pune, Mumbai)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.city}
              onChangeText={(t) => setNewCollege({ ...newCollege, city: t })}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateCollege}>
                <Text style={styles.saveBtnText}>Save College</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowCollegeModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: ADD BRANCH */}
      <Modal visible={showBranchModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Branch / Department</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Branch Name (e.g. Computer Engineering)"
              placeholderTextColor={colors.textMuted}
              value={newBranch.name}
              onChangeText={(t) => setNewBranch({ ...newBranch, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Code (e.g. COMP, IT, MECH, ENTC)"
              placeholderTextColor={colors.textMuted}
              value={newBranch.code}
              onChangeText={(t) => setNewBranch({ ...newBranch, code: t })}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateBranch}>
                <Text style={styles.saveBtnText}>Save Branch</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowBranchModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: ADD DIVISION */}
      <Modal visible={showDivisionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Class Division</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Division Name (e.g. A, B, C, D)"
              placeholderTextColor={colors.textMuted}
              value={newDivision.name}
              onChangeText={(t) => setNewDivision({ ...newDivision, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Semester (e.g. 4)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(newDivision.semester)}
              onChangeText={(t) => setNewDivision({ ...newDivision, semester: Number(t) || 1 })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Academic Year (e.g. 2025-2026)"
              placeholderTextColor={colors.textMuted}
              value={newDivision.academicYear}
              onChangeText={(t) => setNewDivision({ ...newDivision, academicYear: t })}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateDivision}>
                <Text style={styles.saveBtnText}>Save Division</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowDivisionModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: ADD SUBJECT */}
      <Modal visible={showSubjectModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Subject to Semester {currentDivision?.semester}</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Subject Name (e.g. Database Management Systems)"
              placeholderTextColor={colors.textMuted}
              value={newSubject.name}
              onChangeText={(t) => setNewSubject({ ...newSubject, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Subject Code (e.g. DBMS, ADS, SE, JAVA)"
              placeholderTextColor={colors.textMuted}
              value={newSubject.code}
              onChangeText={(t) => setNewSubject({ ...newSubject, code: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Faculty / Professor Name"
              placeholderTextColor={colors.textMuted}
              value={newSubject.facultyName}
              onChangeText={(t) => setNewSubject({ ...newSubject, facultyName: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Total Units / Modules (Default: 5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(newSubject.totalUnits)}
              onChangeText={(t) => setNewSubject({ ...newSubject, totalUnits: Number(t) || 5 })}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateSubject}>
                <Text style={styles.saveBtnText}>Save Subject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowSubjectModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: PROMOTE SEMESTER */}
      <Modal visible={showPromoteModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>🚀 Promote Division Semester</Text>
            <Text style={styles.modalSub}>
              This will update Division {currentDivision?.name} and all its students to the new semester:
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Target Semester (e.g. 5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={String(targetPromoteSemester)}
              onChangeText={(t) => setTargetPromoteSemester(Number(t) || 1)}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handlePromoteSemester}>
                <Text style={styles.saveBtnText}>Confirm Promotion</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowPromoteModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: ADD STUDENT */}
      <Modal visible={showStudentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Student to Class</Text>
            <Text style={styles.modalSub}>
              Adding to Division {currentDivision?.name} (Sem {currentDivision?.semester})
            </Text>

            <View style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', borderWidth: 1, borderColor: 'rgba(59, 130, 246, 0.3)', borderRadius: 8, padding: 10, marginBottom: 14 }}>
              <Text style={{ color: '#93C5FD', fontSize: 12, lineHeight: 17 }}>
                ℹ️ <Text style={{ fontWeight: '700' }}>Default Password</Text> will be automatically set to the student's <Text style={{ fontWeight: '700' }}>Roll Number</Text>. On first login, the student must change it.
              </Text>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Student Full Name (e.g. Rahul Patil)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.name}
              onChangeText={(t) => setNewStudent({ ...newStudent, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Roll Number (e.g. SY25CPE050)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.rollNo}
              onChangeText={(t) => setNewStudent({ ...newStudent, rollNo: t })}
              autoCapitalize="characters"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date of Birth DD/MM/YYYY (Optional)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.dob}
              onChangeText={(t) => setNewStudent({ ...newStudent, dob: t })}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  newStudent.gender === 'male' && styles.genderBtnActive,
                ]}
                onPress={() => setNewStudent({ ...newStudent, gender: 'male' })}
              >
                <Text style={{ color: '#FFF', fontWeight: '600' }}>👦 Male</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  newStudent.gender === 'female' && [styles.genderBtnActive, { backgroundColor: '#EC4899' }],
                ]}
                onPress={() => setNewStudent({ ...newStudent, gender: 'female' })}
              >
                <Text style={{ color: '#FFF', fontWeight: '600' }}>👧 Female</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateStudent}>
                <Text style={styles.saveBtnText}>Add Student</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowStudentModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>

      {/* MODAL: POST OFFICIAL ANNOUNCEMENT */}
      <Modal visible={showAnnouncementModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>📢 Post Official Notice</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Announcement Title"
              placeholderTextColor={colors.textMuted}
              value={newAnnouncement.title}
              onChangeText={(t) => setNewAnnouncement({ ...newAnnouncement, title: t })}
            />
            <TextInput
              style={[styles.modalInput, { height: 90, textAlignVertical: 'top' }]}
              placeholder="Notice Content / Details..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={newAnnouncement.content}
              onChangeText={(t) => setNewAnnouncement({ ...newAnnouncement, content: t })}
            />

            {/* Category selection */}
            <Text style={styles.inputLabel}>Category:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
              {['general', 'exam', 'holiday', 'submission', 'workshop', 'placement'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    newAnnouncement.category === cat && styles.catChipActive,
                  ]}
                  onPress={() => setNewAnnouncement({ ...newAnnouncement, category: cat })}
                >
                  <Text style={[styles.catChipText, newAnnouncement.category === cat && { color: '#FFF' }]}>
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Toggles */}
            <View style={{ flexDirection: 'row', gap: 10, marginVertical: 8 }}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  newAnnouncement.isPinned && styles.toggleBtnActive,
                ]}
                onPress={() => setNewAnnouncement({ ...newAnnouncement, isPinned: !newAnnouncement.isPinned })}
              >
                <Ionicons name="pin" size={16} color={newAnnouncement.isPinned ? '#FFF' : colors.textSecondary} />
                <Text style={{ color: newAnnouncement.isPinned ? '#FFF' : colors.textSecondary, marginLeft: 4 }}>
                  Pin Notice
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  newAnnouncement.isEmergency && [styles.toggleBtnActive, { backgroundColor: '#EF4444' }],
                ]}
                onPress={() => setNewAnnouncement({ ...newAnnouncement, isEmergency: !newAnnouncement.isEmergency })}
              >
                <Ionicons name="alert-circle" size={16} color={newAnnouncement.isEmergency ? '#FFF' : colors.textSecondary} />
                <Text style={{ color: newAnnouncement.isEmergency ? '#FFF' : colors.textSecondary, marginLeft: 4 }}>
                  Emergency Alert
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreateAnnouncement}>
                <Text style={styles.saveBtnText}>Broadcast Notice</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAnnouncementModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 60,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mainTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  mainTabBtnActive: {
    backgroundColor: colors.adminPrimary,
  },
  mainTabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  mainTabBtnTextActive: {
    color: '#FFF',
  },
  hierarchySection: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepNumberBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  subSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 0.5,
    marginVertical: 10,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.adminPrimary,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  addSmallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFF',
  },
  chipsScroll: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  hierarchyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 10,
  },
  hierarchyChipActiveEmerald: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10B981',
  },
  hierarchyChipActiveBlue: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3B82F6',
  },
  hierarchyChipActivePurple: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderColor: '#8B5CF6',
  },
  hierarchyChipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  hierarchyChipTitleActive: {
    color: '#FFF',
  },
  hierarchyChipSub: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  divisionConsoleContainer: {
    marginTop: 10,
  },
  divisionConsoleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  divisionHeaderInfo: {
    flex: 1,
  },
  divisionConsoleTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  divisionConsoleSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  promotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  promotePillText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  repsContainer: {
    gap: 10,
    marginBottom: 12,
  },
  repCard: {
    padding: 14,
    borderWidth: 1,
  },
  repCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  repTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  repRoleTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F59E0B',
  },
  removeRepText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  repAssignedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  repAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repAvatarText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  repAssignedName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  repAssignedMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  changeRepBtn: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changeRepBtnText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  assignRepEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(245, 158, 11, 0.4)',
    borderRadius: 8,
    gap: 6,
  },
  assignRepEmptyBtnText: {
    color: colors.warning,
    fontSize: 13,
    fontWeight: '700',
  },
  subjectCard: {
    width: '48%',
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  subjectCode: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.info,
  },
  subjectName: {
    fontSize: 11,
    color: colors.textPrimary,
    marginTop: 2,
  },
  subjectFaculty: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  studentCard: {
    padding: 12,
    marginBottom: 8,
  },
  studentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  rollBadge: {
    fontSize: 11,
    color: colors.textSecondary,
    backgroundColor: colors.cardSecondary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '600',
  },
  studentMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  studentActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  studentActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  studentActionPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  announcementCard: {
    padding: 14,
    marginBottom: 10,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  emergencyTag: {
    backgroundColor: colors.danger,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  emergencyTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  pinnedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningTint,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  pinnedTagText: {
    color: colors.warning,
    fontSize: 10,
    fontWeight: '800',
  },
  annCategoryPill: {
    color: colors.info,
    fontSize: 10,
    fontWeight: '800',
    backgroundColor: 'rgba(46, 144, 250, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  annTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
  },
  annContent: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  annFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  annDate: {
    fontSize: 11,
    color: colors.textMuted,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  statCard: {
    width: '48%',
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  mainTabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.cardSecondary,
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mainTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 999,
    gap: 6,
  },
  mainTabBtnActive: {
    backgroundColor: colors.primary,
  },
  mainTabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  mainTabBtnTextActive: {
    color: '#FFF',
    fontWeight: '800',
  },
  hierarchySection: {
    marginBottom: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  addSmallBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  chipsScroll: {
    maxHeight: 56,
  },
  hierarchyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardSolid,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hierarchyChipActiveEmerald: {
    backgroundColor: colors.primaryTint,
    borderColor: colors.primary,
  },
  hierarchyChipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  hierarchyChipTitleActive: {
    color: colors.primary,
  },
  hierarchyChipSub: {
    fontSize: 11,
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  modalInput: {
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
    marginBottom: 10,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  studentSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.cardSecondary,
    borderRadius: 8,
    marginBottom: 6,
  },
  studentSelectName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  studentSelectMeta: {
    fontSize: 11,
    color: colors.textMuted,
  },
  cancelModalBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    marginTop: 6,
  },
  cancelModalText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
});

export default SuperAdminDashboard;
