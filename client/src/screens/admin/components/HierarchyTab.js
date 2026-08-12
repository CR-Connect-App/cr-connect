import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';

import DivisionConsole from './DivisionConsole';
import { adminStyles as styles } from '../styles/adminStyles';

export const HierarchyTab = ({
  colleges,
  selectedCollegeId,
  setSelectedCollegeId,
  setShowCollegeModal,
  handleDeleteCollege,
  branches,
  filteredBranches,
  selectedBranchId,
  setSelectedBranchId,
  setShowBranchModal,
  handleDeleteBranch,
  divisions,
  filteredDivisions,
  selectedDivisionId,
  setSelectedDivisionId,
  setShowDivisionModal,
  handleDeleteDivision,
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

  return (
    <View>
      {/* STEP 1: SELECT COLLEGE */}
      <View style={styles.hierarchySection}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.stepTitleRow}>
            <View style={[styles.stepNumberBadge, { backgroundColor: '#10B981' }]}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              SELECT COLLEGE ({colleges.length})
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.addSmallBtn, { backgroundColor: '#10B981' }]}
            onPress={() => setShowCollegeModal(true)}
            activeOpacity={0.8}
          >
            <Feather name="plus" size={16} color="#FFF" />
            <Text style={styles.addSmallBtnText}>+ College</Text>
          </TouchableOpacity>
        </View>

        {colleges.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No colleges registered yet. Tap "+ College" above.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipsScroll}
          >
            {colleges.map((c) => {
              const isSelected = selectedCollegeId === c._id;
              return (
                <TouchableOpacity
                  key={c._id}
                  style={[
                    styles.hierarchyChip,
                    { backgroundColor: colors.cardSolid, borderColor: colors.border },
                    isSelected && [
                      styles.hierarchyChipActiveEmerald,
                      {
                        backgroundColor: isDarkMode
                          ? 'rgba(16, 185, 129, 0.2)'
                          : '#EAFBF1',
                      },
                    ],
                  ]}
                  onPress={() => {
                    setSelectedCollegeId(c._id);
                    const vBranches = branches.filter(
                      (b) => (b.collegeId?._id || b.collegeId) === c._id
                    );
                    if (vBranches.length > 0) {
                      setSelectedBranchId(vBranches[0]._id);
                      const vDivs = divisions.filter(
                        (d) => (d.branchId?._id || d.branchId) === vBranches[0]._id
                      );
                      setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                    } else {
                      setSelectedBranchId(null);
                      setSelectedDivisionId(null);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Feather
                    name="school"
                    size={18}
                    color="#10B981"
                    style={{ marginRight: 6 }}
                  />
                  <View>
                    <Text
                      style={[
                        styles.hierarchyChipTitle,
                        { color: colors.textPrimary },
                        isSelected && {
                          color: isDarkMode ? '#FFF' : '#065F46',
                          fontWeight: '800',
                        },
                      ]}
                    >
                      {c.name}
                    </Text>
                    <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                      {c.code} {c.city ? `• ${c.city}` : ''}
                    </Text>
                  </View>
                  {isSelected && (
                    <TouchableOpacity
                      style={{ marginLeft: 8 }}
                      onPress={() => handleDeleteCollege(c._id)}
                    >
                      <Feather name="trash-2" size={14} color="#EF4444" />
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
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                SELECT BRANCH / DEPT ({filteredBranches.length})
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addSmallBtn, { backgroundColor: '#3B82F6' }]}
              onPress={() => setShowBranchModal(true)}
              activeOpacity={0.8}
            >
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={styles.addSmallBtnText}>+ Branch</Text>
            </TouchableOpacity>
          </View>

          {filteredBranches.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No branches in this college yet. Tap "+ Branch" to create one.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsScroll}
            >
              {filteredBranches.map((b) => {
                const isSelected = selectedBranchId === b._id;
                return (
                  <TouchableOpacity
                    key={b._id}
                    style={[
                      styles.hierarchyChip,
                      { backgroundColor: colors.cardSolid, borderColor: colors.border },
                      isSelected && [
                        styles.hierarchyChipActiveBlue,
                        {
                          backgroundColor: isDarkMode
                            ? 'rgba(59, 130, 246, 0.2)'
                            : '#EFF6FF',
                        },
                      ],
                    ]}
                    onPress={() => {
                      setSelectedBranchId(b._id);
                      const vDivs = divisions.filter(
                        (d) => (d.branchId?._id || d.branchId) === b._id
                      );
                      setSelectedDivisionId(vDivs.length > 0 ? vDivs[0]._id : null);
                    }}
                    activeOpacity={0.7}
                  >
                    <Feather
                      name="git-network"
                      size={18}
                      color="#3B82F6"
                      style={{ marginRight: 6 }}
                    />
                    <View>
                      <Text
                        style={[
                          styles.hierarchyChipTitle,
                          { color: colors.textPrimary },
                          isSelected && {
                            color: isDarkMode ? '#FFF' : '#1E40AF',
                            fontWeight: '800',
                          },
                        ]}
                      >
                        {b.name}
                      </Text>
                      <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                        {b.code} • {b.durationYears || 4} Yrs
                      </Text>
                    </View>
                    {isSelected && (
                      <TouchableOpacity
                        style={{ marginLeft: 8 }}
                        onPress={() => handleDeleteBranch(b._id)}
                      >
                        <Feather name="trash-2" size={14} color="#EF4444" />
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
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                SELECT DIVISION / CLASS ({filteredDivisions.length})
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addSmallBtn, { backgroundColor: '#8B5CF6' }]}
              onPress={() => setShowDivisionModal(true)}
              activeOpacity={0.8}
            >
              <Feather name="plus" size={16} color="#FFF" />
              <Text style={styles.addSmallBtnText}>+ Division</Text>
            </TouchableOpacity>
          </View>

          {filteredDivisions.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No divisions created in this branch yet. Tap "+ Division" to create one.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsScroll}
            >
              {filteredDivisions.map((d) => {
                const isSelected = selectedDivisionId === d._id;
                return (
                  <TouchableOpacity
                    key={d._id}
                    style={[
                      styles.hierarchyChip,
                      { backgroundColor: colors.cardSolid, borderColor: colors.border },
                      isSelected && [
                        styles.hierarchyChipActivePurple,
                        {
                          backgroundColor: isDarkMode
                            ? 'rgba(139, 92, 246, 0.2)'
                            : '#F5F3FF',
                        },
                      ],
                    ]}
                    onPress={() => setSelectedDivisionId(d._id)}
                    activeOpacity={0.7}
                  >
                    <Feather
                      name="grid"
                      size={18}
                      color="#8B5CF6"
                      style={{ marginRight: 6 }}
                    />
                    <View>
                      <Text
                        style={[
                          styles.hierarchyChipTitle,
                          { color: colors.textPrimary },
                          isSelected && {
                            color: isDarkMode ? '#FFF' : '#5B21B6',
                            fontWeight: '800',
                          },
                        ]}
                      >
                        Division {d.name}
                      </Text>
                      <Text style={[styles.hierarchyChipSub, { color: colors.textMuted }]}>
                        Sem {d.semester} • {d.academicYear}
                      </Text>
                    </View>
                    {isSelected && (
                      <TouchableOpacity
                        style={{ marginLeft: 8 }}
                        onPress={() => handleDeleteDivision(d._id)}
                      >
                        <Feather name="trash-2" size={14} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}

      {/* STEP 4: DIVISION CONSOLE */}
      {selectedDivisionId && currentDivision ? (
        <DivisionConsole
          currentDivision={currentDivision}
          semesterSubjects={semesterSubjects}
          divisionStudents={divisionStudents}
          setTargetPromoteSemester={setTargetPromoteSemester}
          setShowPromoteModal={setShowPromoteModal}
          handleRemoveRep={handleRemoveRep}
          setAssigningRep={setAssigningRep}
          setShowSubjectModal={setShowSubjectModal}
          handleDeleteSubject={handleDeleteSubject}
          setBulkStudentsList={setBulkStudentsList}
          setRawCSVText={setRawCSVText}
          setUploadedFileName={setUploadedFileName}
          setShowBulkImportModal={setShowBulkImportModal}
          setShowStudentModal={setShowStudentModal}
          handleAssignRep={handleAssignRep}
          handleResetPassword={handleResetPassword}
          handleDeleteStudent={handleDeleteStudent}
          onRefresh={onRefresh}
          loading={loading}
        />
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 , backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Please select a Division above to manage its CR, LR, Subjects, and Student Roster.
          </Text>
        </View>
      )}
    </View>
  );
};

export default HierarchyTab;
