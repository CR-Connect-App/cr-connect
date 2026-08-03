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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { colors } from '../../theme/colors';
import GlassCard from '../../components/GlassCard';
import RoleBadge from '../../components/RoleBadge';

export const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tab management
  const [activeTab, setActiveTab] = useState('overview'); // overview, colleges, branches, divisions, students

  // Modals
  const [showCollegeModal, setShowCollegeModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [showDivisionModal, setShowDivisionModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);

  // Form states
  const [newCollege, setNewCollege] = useState({ name: '', code: '', city: '', state: '' });
  const [newBranch, setNewBranch] = useState({ collegeId: '', name: '', code: '', durationYears: 4 });
  const [newDivision, setNewDivision] = useState({ collegeId: '', branchId: '', name: '', semester: 4, academicYear: '2025-2026' });
  const [newStudent, setNewStudent] = useState({
    name: '',
    rollNo: '',
    dob: '',
    gender: 'male',
    collegeId: '',
    branchId: '',
    divisionId: '',
    semester: 4,
    role: 'student',
  });

  const [assigningRep, setAssigningRep] = useState(null); // { divisionId, role }

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, collegesRes, branchesRes, divisionsRes, studentsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/colleges'),
        api.get('/admin/branches'),
        api.get('/admin/divisions'),
        api.get('/admin/students'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (collegesRes.data.success) {
        setColleges(collegesRes.data.colleges);
        if (collegesRes.data.colleges.length > 0) {
          const defaultCollege = collegesRes.data.colleges[0]._id;
          setNewBranch((b) => ({ ...b, collegeId: defaultCollege }));
          setNewDivision((d) => ({ ...d, collegeId: defaultCollege }));
          setNewStudent((s) => ({ ...s, collegeId: defaultCollege }));
        }
      }
      if (branchesRes.data.success) {
        setBranches(branchesRes.data.branches);
        if (branchesRes.data.branches.length > 0) {
          const defaultBranch = branchesRes.data.branches[0]._id;
          setNewDivision((d) => ({ ...d, branchId: defaultBranch }));
          setNewStudent((s) => ({ ...s, branchId: defaultBranch }));
        }
      }
      if (divisionsRes.data.success) {
        setDivisions(divisionsRes.data.divisions);
        if (divisionsRes.data.divisions.length > 0) {
          setNewStudent((s) => ({ ...s, divisionId: divisionsRes.data.divisions[0]._id }));
        }
      }
      if (studentsRes.data.success) setStudents(studentsRes.data.students);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollege = async () => {
    if (!newCollege.name || !newCollege.code) return;
    try {
      const res = await api.post('/admin/colleges', newCollege);
      if (res.data.success) {
        setShowCollegeModal(false);
        setNewCollege({ name: '', code: '', city: '', state: '' });
        fetchAdminData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create college');
    }
  };

  const handleCreateBranch = async () => {
    if (!newBranch.name || !newBranch.code) return;
    try {
      const res = await api.post('/admin/branches', newBranch);
      if (res.data.success) {
        setShowBranchModal(false);
        setNewBranch({ collegeId: colleges[0]?._id || '', name: '', code: '', durationYears: 4 });
        fetchAdminData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create branch');
    }
  };

  const handleCreateDivision = async () => {
    if (!newDivision.name) return;
    try {
      const res = await api.post('/admin/divisions', newDivision);
      if (res.data.success) {
        setShowDivisionModal(false);
        setNewDivision({
          collegeId: colleges[0]?._id || '',
          branchId: branches[0]?._id || '',
          name: '',
          semester: 4,
          academicYear: '2025-2026',
        });
        fetchAdminData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to create division');
    }
  };

  const handleCreateStudent = async () => {
    if (!newStudent.name || !newStudent.rollNo || !newStudent.dob) {
      alert('Name, Roll Number, and DOB (DD/MM/YYYY) are required');
      return;
    }
    try {
      const res = await api.post('/admin/students', newStudent);
      if (res.data.success) {
        setShowStudentModal(false);
        setNewStudent({
          name: '',
          rollNo: '',
          dob: '',
          gender: 'male',
          collegeId: colleges[0]?._id || '',
          branchId: branches[0]?._id || '',
          divisionId: divisions[0]?._id || '',
          semester: 4,
          role: 'student',
        });
        fetchAdminData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to add student');
    }
  };

  const handleAssignRep = async (divisionId, userId, roleType) => {
    try {
      const res = await api.post(`/admin/divisions/${divisionId}/assign-rep`, {
        userId,
        role: roleType,
      });
      if (res.data.success) {
        setAssigningRep(null);
        fetchAdminData();
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to assign representative');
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Banner */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>⚡ Super Admin Console</Text>
          <Text style={styles.headerSub}>Manage Multi-College Hierarchy, Branches, Divisions & Reps</Text>
        </View>
        <RoleBadge role="superadmin" />
      </View>

      {/* Navigation Sub-Tabs */}
      <View style={styles.navTabs}>
        {['overview', 'colleges', 'branches', 'divisions', 'students'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.navTab, activeTab === tab && styles.navTabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.navTabText, activeTab === tab && styles.navTabTextActive]}>
              {tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <GlassCard style={styles.statCard}>
              <Ionicons name="school" size={24} color="#10B981" />
              <Text style={styles.statNumber}>{stats?.colleges || 0}</Text>
              <Text style={styles.statLabel}>Colleges</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="git-network" size={24} color="#3B82F6" />
              <Text style={styles.statNumber}>{stats?.branches || 0}</Text>
              <Text style={styles.statLabel}>Branches</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="grid" size={24} color="#8B5CF6" />
              <Text style={styles.statNumber}>{stats?.divisions || 0}</Text>
              <Text style={styles.statLabel}>Divisions</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="people" size={24} color="#06B6D4" />
              <Text style={styles.statNumber}>{stats?.students || 0}</Text>
              <Text style={styles.statLabel}>Students</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="ribbon" size={24} color="#EC4899" />
              <Text style={styles.statNumber}>{stats?.representatives || 0}</Text>
              <Text style={styles.statLabel}>CRs & LRs</Text>
            </GlassCard>

            <GlassCard style={styles.statCard}>
              <Ionicons name="document-text" size={24} color="#F59E0B" />
              <Text style={styles.statNumber}>{stats?.notes || 0}</Text>
              <Text style={styles.statLabel}>Notes Uploaded</Text>
            </GlassCard>
          </View>

          {/* Quick Action Buttons */}
          <Text style={styles.sectionTitle}>QUICK MANAGEMENT ACTIONS</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowCollegeModal(true)}>
              <Ionicons name="add-circle" size={20} color="#10B981" />
              <Text style={styles.actionBtnText}>Add College</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowBranchModal(true)}>
              <Ionicons name="add-circle" size={20} color="#3B82F6" />
              <Text style={styles.actionBtnText}>Add Branch</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowDivisionModal(true)}>
              <Ionicons name="add-circle" size={20} color="#8B5CF6" />
              <Text style={styles.actionBtnText}>Add Division</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowStudentModal(true)}>
              <Ionicons name="person-add" size={20} color="#06B6D4" />
              <Text style={styles.actionBtnText}>Add Student / Rep</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* COLLEGES TAB */}
      {activeTab === 'colleges' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>REGISTERED COLLEGES ({colleges.length})</Text>
            <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowCollegeModal(true)}>
              <Ionicons name="add" size={18} color="#FFF" />
              <Text style={styles.addSmallBtnText}>Add College</Text>
            </TouchableOpacity>
          </View>

          {colleges.map((c) => (
            <GlassCard key={c._id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{c.name}</Text>
                <View style={styles.codePill}>
                  <Text style={styles.codePillText}>{c.code}</Text>
                </View>
              </View>
              <Text style={styles.itemMeta}>
                📍 {c.city}, {c.state}
              </Text>
            </GlassCard>
          ))}
        </View>
      )}

      {/* BRANCHES TAB */}
      {activeTab === 'branches' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>DEPARTMENTS & BRANCHES ({branches.length})</Text>
            <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowBranchModal(true)}>
              <Ionicons name="add" size={18} color="#FFF" />
              <Text style={styles.addSmallBtnText}>Add Branch</Text>
            </TouchableOpacity>
          </View>

          {branches.map((b) => (
            <GlassCard key={b._id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{b.name}</Text>
                <View style={styles.codePill}>
                  <Text style={styles.codePillText}>{b.code}</Text>
                </View>
              </View>
              <Text style={styles.itemMeta}>
                🏫 College: {b.collegeId?.name || 'N/A'} • Duration: {b.durationYears} Years
              </Text>
            </GlassCard>
          ))}
        </View>
      )}

      {/* DIVISIONS TAB */}
      {activeTab === 'divisions' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>CLASS DIVISIONS & REPRESENTATIVES ({divisions.length})</Text>
            <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowDivisionModal(true)}>
              <Ionicons name="add" size={18} color="#FFF" />
              <Text style={styles.addSmallBtnText}>Add Division</Text>
            </TouchableOpacity>
          </View>

          {divisions.map((d) => (
            <GlassCard key={d._id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>
                  {d.branchId?.name} - Sem {d.semester} ({d.name})
                </Text>
                <View style={styles.codePill}>
                  <Text style={styles.codePillText}>{d.academicYear}</Text>
                </View>
              </View>

              {/* CR and LR Badges */}
              <View style={styles.repsRow}>
                <View style={styles.repBox}>
                  <Text style={styles.repBoxLabel}>👑 Class Representative (CR):</Text>
                  <Text style={styles.repBoxName}>
                    {d.crId ? `${d.crId.name} (${d.crId.rollNo})` : 'Not Assigned'}
                  </Text>
                  <TouchableOpacity
                    style={styles.reassignBtn}
                    onPress={() => setAssigningRep({ divisionId: d._id, role: 'cr' })}
                  >
                    <Text style={styles.reassignBtnText}>Assign / Change CR</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.repBox, { borderColor: 'rgba(236, 72, 153, 0.3)' }]}>
                  <Text style={[styles.repBoxLabel, { color: '#F472B6' }]}>🌸 Ladies Representative (LR):</Text>
                  <Text style={styles.repBoxName}>
                    {d.lrId ? `${d.lrId.name} (${d.lrId.rollNo})` : 'Not Assigned'}
                  </Text>
                  <TouchableOpacity
                    style={[styles.reassignBtn, { backgroundColor: 'rgba(236, 72, 153, 0.15)' }]}
                    onPress={() => setAssigningRep({ divisionId: d._id, role: 'lr' })}
                  >
                    <Text style={[styles.reassignBtnText, { color: '#F472B6' }]}>Assign / Change LR</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>
      )}

      {/* STUDENTS TAB */}
      {activeTab === 'students' && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>STUDENT ROSTER ({students.length})</Text>
            <TouchableOpacity style={styles.addSmallBtn} onPress={() => setShowStudentModal(true)}>
              <Ionicons name="person-add" size={18} color="#FFF" />
              <Text style={styles.addSmallBtnText}>Add Student</Text>
            </TouchableOpacity>
          </View>

          {students.map((s) => (
            <GlassCard key={s._id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.itemTitle}>{s.name}</Text>
                  <Text style={styles.rollBadge}>{s.rollNo}</Text>
                </View>
                <RoleBadge role={s.role} size="sm" />
              </View>
              <Text style={styles.itemMeta}>
                DOB: {s.dob} • Gender: {s.gender} • Sem {s.semester} (Div {s.divisionId?.name || 'A'})
              </Text>
            </GlassCard>
          ))}
        </View>
      )}

      {/* MODAL: ASSIGN REPRESENTATIVE */}
      <Modal visible={!!assigningRep} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Assign {assigningRep?.role === 'cr' ? 'Class Representative (CR)' : 'Ladies Representative (LR)'}
            </Text>
            <Text style={styles.modalSub}>Select a registered student from this division:</Text>

            <ScrollView style={{ maxHeight: 300, marginVertical: 12 }}>
              {students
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
                        Roll: {student.rollNo} • Current: {student.role.toUpperCase()}
                      </Text>
                    </View>
                    <Ionicons name="checkmark-circle-outline" size={24} color={colors.adminPrimary} />
                  </TouchableOpacity>
                ))}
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
              placeholder="College Name (e.g. St. Xavier's Institute)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.name}
              onChangeText={(t) => setNewCollege({ ...newCollege, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Code (e.g. SXIET)"
              placeholderTextColor={colors.textMuted}
              value={newCollege.code}
              onChangeText={(t) => setNewCollege({ ...newCollege, code: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="City (e.g. Mumbai)"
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

      {/* MODAL: ADD STUDENT */}
      <Modal visible={showStudentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Student / Representative</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name"
              placeholderTextColor={colors.textMuted}
              value={newStudent.name}
              onChangeText={(t) => setNewStudent({ ...newStudent, name: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Roll Number (e.g. 22COMP107)"
              placeholderTextColor={colors.textMuted}
              value={newStudent.rollNo}
              onChangeText={(t) => setNewStudent({ ...newStudent, rollNo: t })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date of Birth DD/MM/YYYY (Default Password)"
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
                <Text style={{ color: '#FFF' }}>Male</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderBtn,
                  newStudent.gender === 'female' && styles.genderBtnActive,
                ]}
                onPress={() => setNewStudent({ ...newStudent, gender: 'female' })}
              >
                <Text style={{ color: '#FFF' }}>Female</Text>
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
    paddingBottom: 40,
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
  navTabs: {
    flexDirection: 'row',
    backgroundColor: colors.cardSolid,
    borderRadius: 10,
    padding: 4,
    marginBottom: 18,
  },
  navTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  navTabActive: {
    backgroundColor: colors.adminPrimary,
  },
  navTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  navTabTextActive: {
    color: '#FFF',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    alignItems: 'center',
    paddingVertical: 18,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: colors.cardSolid,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.adminPrimary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addSmallBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 11,
    marginLeft: 4,
  },
  itemCard: {
    padding: 14,
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  codePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  codePillText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  rollBadge: {
    marginLeft: 8,
    fontSize: 11,
    color: colors.studentPrimary,
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '700',
  },
  repsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  repBox: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  repBoxLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#818CF8',
    marginBottom: 4,
  },
  repBoxName: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: 6,
  },
  reassignBtn: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
  },
  reassignBtnText: {
    fontSize: 11,
    color: '#818CF8',
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    padding: 20,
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
    backgroundColor: '#0F172A',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.adminPrimary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  studentSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  studentSelectName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  studentSelectMeta: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  cancelModalBtn: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelModalText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  genderBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  genderBtnActive: {
    backgroundColor: colors.adminPrimary,
    borderColor: colors.adminPrimary,
  },
});

export default SuperAdminDashboard;
