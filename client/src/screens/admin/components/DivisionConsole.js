import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import GlassCard from '../../../components/GlassCard';
import RoleBadge from '../../../components/RoleBadge';
import { adminStyles as styles } from '../styles/adminStyles';

export const DivisionConsole = ({
  currentDivision,
  semesterSubjects,
  divisionStudents,
  setTargetPromoteSemester,
  setShowPromoteModal,
  handleRemoveRep,
  setAssigningRep,
  setShowSubjectModal,
  handleDeleteSubject,
  setBulkStudentsList,
  setRawCSVText,
  setUploadedFileName,
  setShowBulkImportModal,
  setShowStudentModal,
  handleAssignRep,
  handleResetPassword,
  handleDeleteStudent,
  onRefresh,
  loading,
}) => {
  const { colors, isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return divisionStudents;
    const lowerQuery = searchQuery.toLowerCase();
    return divisionStudents.filter(
      (s) =>
        (s.name && s.name.toLowerCase().includes(lowerQuery)) ||
        (s.rollNo && s.rollNo.toLowerCase().includes(lowerQuery))
    );
  }, [divisionStudents, searchQuery]);

  return (
    <View style={styles.divisionConsoleContainer}>
      {/* Active Class Header */}
      <GlassCard style={styles.divisionConsoleHeader}>
        <View style={styles.divisionHeaderInfo}>
          <Text style={[styles.divisionConsoleTitle, { color: colors.textPrimary }]}>
            {currentDivision.branchId?.name || 'Branch'} — Division {currentDivision.name}
          </Text>
          <Text style={[styles.divisionConsoleSubtitle, { color: colors.textSecondary }]}>
            Semester {currentDivision.semester} • Academic Year {currentDivision.academicYear}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.promotePill}
          onPress={() => {
            setTargetPromoteSemester(Number(currentDivision.semester) + 1);
            setShowPromoteModal(true);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="trending-up" size={14} color="#10B981" />
          <Text style={styles.promotePillText}>Promote Sem</Text>
        </TouchableOpacity>
      </GlassCard>

      {/* 👑 CR & LR LEADERSHIP SECTION */}
      <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
        👑 CLASS & LADIES REPRESENTATIVES (CR & LR)
      </Text>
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
                <Text style={[styles.repAssignedName, { color: colors.textPrimary }]}>
                  {currentDivision.crId.name}
                </Text>
                <Text style={[styles.repAssignedMeta, { color: colors.textSecondary }]}>
                  Roll: {currentDivision.crId.rollNo}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.changeRepBtn}
                onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
                activeOpacity={0.8}
              >
                <Text style={styles.changeRepBtnText}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.assignRepEmptyBtn}
              onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'cr' })}
              activeOpacity={0.8}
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
                <Text style={[styles.repAssignedName, { color: colors.textPrimary }]}>
                  {currentDivision.lrId.name}
                </Text>
                <Text style={[styles.repAssignedMeta, { color: colors.textSecondary }]}>
                  Roll: {currentDivision.lrId.rollNo}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.changeRepBtn, { backgroundColor: 'rgba(236, 72, 153, 0.2)' }]}
                onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                activeOpacity={0.8}
              >
                <Text style={[styles.changeRepBtnText, { color: '#F472B6' }]}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.assignRepEmptyBtn, { borderColor: 'rgba(236, 72, 153, 0.4)' }]}
              onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
              activeOpacity={0.8}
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
        <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
          📚 SUBJECTS FOR SEMESTER {currentDivision.semester} ({semesterSubjects.length})
        </Text>
        <TouchableOpacity
          style={[styles.addSmallBtn, { backgroundColor: '#EC4899' }]}
          onPress={() => setShowSubjectModal(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={16} color="#FFF" />
          <Text style={styles.addSmallBtnText}>+ Subject</Text>
        </TouchableOpacity>
      </View>

      {semesterSubjects.length === 0 ? (
        <GlassCard style={styles.emptyCard}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No subjects added for Sem {currentDivision.semester} yet. (e.g. DBMS, ADS, Software
            Eng, Java). Tap "+ Subject" above.
          </Text>
        </GlassCard>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {semesterSubjects.map((subj) => (
            <GlassCard key={subj._id} style={styles.subjectCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.subjectCode}>{subj.code}</Text>
                <Text style={[styles.subjectName, { color: colors.textPrimary }]}>
                  {subj.name}
                </Text>
                {subj.facultyName ? (
                  <Text style={[styles.subjectFaculty, { color: colors.textMuted }]}>
                    Prof. {subj.facultyName}
                  </Text>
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
        <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
          👥 STUDENT ROSTER ({filteredStudents.length}/{divisionStudents.length})
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TouchableOpacity
            style={[styles.addSmallBtn, { backgroundColor: '#10B981' }]}
            onPress={() => {
              setBulkStudentsList([]);
              setRawCSVText('');
              setUploadedFileName('');
              setShowBulkImportModal(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="cloud-upload" size={15} color="#FFF" />
            <Text style={styles.addSmallBtnText}>Bulk Import</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addSmallBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowStudentModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="person-add" size={15} color="#FFF" />
            <Text style={styles.addSmallBtnText}>+ Add Student</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={{ backgroundColor: colors.cardSecondary, borderColor: colors.border, borderWidth: 1, borderRadius: 10, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 44 }}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={{ flex: 1, marginLeft: 8, color: colors.textPrimary, fontSize: 14 }}
            placeholder="Search by Name or Roll No..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {filteredStudents.length === 0 ? (
        <GlassCard style={styles.emptyCard}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {searchQuery ? 'No students found matching your search.' : 'No students added in this division yet. Tap "+ Add Student" to create student logins.'}
          </Text>
        </GlassCard>
      ) : (
        filteredStudents.map((student) => (
          <GlassCard key={student._id} style={styles.studentCard}>
            <View style={styles.studentCardHeader}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={[styles.studentName, { color: colors.textPrimary }]}>
                    {student.name}
                  </Text>
                  <Text
                    style={[
                      styles.rollBadge,
                      {
                        backgroundColor: colors.cardSecondary,
                        color: colors.textSecondary,
                      },
                    ]}
                  >
                    {student.rollNo}
                  </Text>
                </View>
                <Text style={[styles.studentMeta, { color: colors.textMuted }]}>
                  Default Pass: {student.rollNo} • Gender: {student.gender} • Sem{' '}
                  {student.semester}
                </Text>
              </View>
              <RoleBadge role={student.role} size="sm" />
            </View>

            {/* Student Quick Action Buttons */}
            <View style={[styles.studentActionsRow, { borderTopColor: colors.border }]}>
              {student.role !== 'cr' && (
                <TouchableOpacity
                  style={[
                    styles.studentActionPill,
                    { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  ]}
                  onPress={() => handleAssignRep(currentDivision._id, student._id, 'cr')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="ribbon" size={14} color="#F59E0B" />
                  <Text style={[styles.studentActionPillText, { color: '#F59E0B' }]}>Set CR</Text>
                </TouchableOpacity>
              )}

              {student.role !== 'lr' && student.gender === 'female' && (
                <TouchableOpacity
                  style={[
                    styles.studentActionPill,
                    { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                  ]}
                  onPress={() => handleAssignRep(currentDivision._id, student._id, 'lr')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="heart" size={14} color="#EC4899" />
                  <Text style={[styles.studentActionPillText, { color: '#EC4899' }]}>Set LR</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.studentActionPill,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                ]}
                onPress={() => handleResetPassword(student._id)}
                activeOpacity={0.8}
              >
                <Ionicons name="key-outline" size={14} color="#3B82F6" />
                <Text style={[styles.studentActionPillText, { color: '#3B82F6' }]}>
                  Reset Pass
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.studentActionPill,
                  { backgroundColor: colors.cardSecondary, borderColor: 'rgba(239, 68, 68, 0.3)' },
                ]}
                onPress={() => handleDeleteStudent(student._id)}
                activeOpacity={0.8}
              >
                <Ionicons name="trash-outline" size={14} color="#EF4444" />
                <Text style={[styles.studentActionPillText, { color: '#EF4444' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        ))
      )}
    </View>
  );
};

export default DivisionConsole;
