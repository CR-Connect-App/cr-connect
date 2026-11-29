import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { colors, spacing } from '../../../theme';
import SectionHeader from '../../../components/SectionHeader';
import Divider from '../../../components/Divider';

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
      <View style={[styles.divisionConsoleHeader, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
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
          <Feather name="trending-up" size={14} color="#10B981" />
          <Text style={styles.promotePillText}>Promote Sem</Text>
        </TouchableOpacity>
      </View>

      {/* 👑 CR & LR LEADERSHIP SECTION */}
      <Divider space={spacing.md} />
      <SectionHeader title="👑 CLASS & LADIES REPRESENTATIVES (CR & LR)" />
      
      <View style={styles.repsContainer}>
        {/* CR Card */}
        <View style={[styles.repCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.repCardHeader}>
            <View style={styles.repTitleRow}>
              <Feather name="award" size={20} color="#F59E0B" />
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
              <Feather name="user-plus" size={16} color="#F59E0B" />
              <Text style={styles.assignRepEmptyBtnText}>+ Assign Class Representative (CR)</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* LR Card */}
        <View style={[styles.repCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.repCardHeader}>
            <View style={styles.repTitleRow}>
              <Feather name="heart" size={20} color={colors.primary} />
              <Text style={[styles.repRoleTitle, { color: colors.primary }]}>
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
              <View style={[styles.repAvatarCircle, { backgroundColor: colors.primary }]}>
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
                style={[styles.changeRepBtn, { backgroundColor: colors.primaryTint }]}
                onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
                activeOpacity={0.8}
              >
                <Text style={[styles.changeRepBtnText, { color: colors.primary }]}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.assignRepEmptyBtn, { borderColor: colors.border }]}
              onPress={() => setAssigningRep({ divisionId: currentDivision._id, role: 'lr' })}
              activeOpacity={0.8}
            >
              <Feather name="user-plus" size={16} color={colors.primary} />
              <Text style={[styles.assignRepEmptyBtnText, { color: colors.primary }]}>
                + Assign Ladies Representative (LR)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 📚 SUBJECTS MANAGEMENT FOR THIS SEMESTER */}
      <Divider space={spacing.md} />
      <SectionHeader 
        title={`📚 SUBJECTS FOR SEMESTER ${currentDivision.semester} (${semesterSubjects.length})`}
        rightElement={
          <TouchableOpacity
            style={styles.addSmallBtn}
            onPress={() => setShowSubjectModal(true)}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={16} color={colors.primary} />
            <Text style={styles.addSmallBtnText}>Subject</Text>
          </TouchableOpacity>
        }
      />

      {semesterSubjects.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No subjects added for Sem {currentDivision.semester} yet. (e.g. DBMS, ADS, Software
            Eng, Java). Tap "+ Subject" above.
          </Text>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {semesterSubjects.map((subj) => (
            <View key={subj._id} style={[styles.subjectCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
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
                <Feather name="trash-2" size={14} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* 👥 STUDENTS IN THIS CLASS */}
      <Divider space={spacing.md} />
      <SectionHeader 
        title={`👥 STUDENT ROSTER (${filteredStudents.length}/${divisionStudents.length})`}
        rightElement={
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TouchableOpacity
              style={[styles.addSmallBtn, { backgroundColor: colors.primaryTint || '#EEF2FF' }]}
              onPress={() => {
                setBulkStudentsList([]);
                setRawCSVText('');
                setUploadedFileName('');
                setShowBulkImportModal(true);
              }}
              activeOpacity={0.8}
            >
              <Feather name="upload-cloud" size={15} color={colors.primary} />
              <Text style={[styles.addSmallBtnText, { color: colors.primary }]}>Import</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addSmallBtn, { backgroundColor: colors.primaryTint || '#EEF2FF' }]}
              onPress={() => setShowStudentModal(true)}
              activeOpacity={0.8}
            >
              <Feather name="user-plus" size={15} color={colors.primary} />
              <Text style={[styles.addSmallBtnText, { color: colors.primary }]}>Student</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={{ backgroundColor: colors.cardSecondary, borderColor: colors.border, borderWidth: 1, borderRadius: 10, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 44 }}>
          <Feather name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={{ flex: 1, marginLeft: 8, color: colors.textPrimary, fontSize: 14 }}
            placeholder="Search by Name or Roll No..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
              <Feather name="x-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {filteredStudents.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {searchQuery ? 'No students found matching your search.' : 'No students added in this division yet. Tap "+ Add Student" to create student logins.'}
          </Text>
        </View>
      ) : (
        filteredStudents.map((student) => (
          <View key={student._id} style={[styles.studentCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
            <View style={styles.studentCardHeader}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text 
                    style={[styles.studentName, { color: colors.textPrimary, flexShrink: 1 }]}
                    numberOfLines={1}
                  >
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
                  <Feather name="award" size={14} color="#F59E0B" />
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
                  <Feather name="heart" size={14} color="#EC4899" />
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
                <Feather name="key" size={14} color="#3B82F6" />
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
                <Feather name="trash-2" size={14} color="#EF4444" />
                <Text style={[styles.studentActionPillText, { color: '#EF4444' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );
};

export default DivisionConsole;
