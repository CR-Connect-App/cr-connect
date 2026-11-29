import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { colors, spacing } from '../../../theme';
import SectionHeader from '../../../components/SectionHeader';
import Divider from '../../../components/Divider';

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
        <SectionHeader 
          title={`SELECT COLLEGE (${colleges.length})`}
          rightElement={
            <TouchableOpacity
              style={[styles.addSmallBtn, { backgroundColor: colors.primaryTint || '#EEF2FF' }]}
              onPress={() => setShowCollegeModal(true)}
              activeOpacity={0.8}
            >
              <Feather name="plus" size={16} color={colors.primary} />
              <Text style={[styles.addSmallBtnText, { color: colors.primary }]}>College</Text>
            </TouchableOpacity>
          }
        />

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
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    isSelected && [
                      styles.hierarchyChipActive,
                      {
                        backgroundColor: colors.primaryTint,
                        borderColor: colors.primary,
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
                    name="book"
                    size={18}
                    color={isSelected ? colors.primary : colors.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <View>
                    <Text
                      style={[
                        styles.hierarchyChipTitle,
                        { color: colors.textPrimary },
                        isSelected && {
                          color: '#0F172A',
                          fontWeight: '800',
                        },
                      ]}
                    >
                      {c.name}
                    </Text>
                    <Text style={[
                      styles.hierarchyChipSub, 
                      { color: colors.textMuted },
                      isSelected && { color: '#312E81' }
                    ]}>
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
          <Divider space={spacing.md} />
          <SectionHeader 
            title={`SELECT BRANCH (${filteredBranches.length})`}
            rightElement={
              <TouchableOpacity
                style={[styles.addSmallBtn, { backgroundColor: colors.primaryTint || '#EEF2FF' }]}
                onPress={() => setShowBranchModal(true)}
                activeOpacity={0.8}
              >
                <Feather name="plus" size={16} color={colors.primary} />
                <Text style={[styles.addSmallBtnText, { color: colors.primary }]}>Branch</Text>
              </TouchableOpacity>
            }
          />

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
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      isSelected && [
                        styles.hierarchyChipActive,
                        {
                          backgroundColor: colors.primaryTint,
                          borderColor: colors.primary,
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
                      name="git-branch"
                      size={18}
                      color={isSelected ? colors.primary : colors.textMuted}
                      style={{ marginRight: 6 }}
                    />
                    <View>
                      <Text
                        style={[
                          styles.hierarchyChipTitle,
                          { color: colors.textPrimary },
                          isSelected && {
                            color: '#0F172A',
                            fontWeight: '800',
                          },
                        ]}
                      >
                        {b.name}
                      </Text>
                      <Text style={[
                        styles.hierarchyChipSub, 
                        { color: colors.textMuted },
                        isSelected && { color: '#312E81' }
                      ]}>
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
          <Divider space={spacing.md} />
          <SectionHeader 
            title={`SELECT DIVISION (${filteredDivisions.length})`}
            rightElement={
              <TouchableOpacity
                style={[styles.addSmallBtn, { backgroundColor: colors.primaryTint || '#EEF2FF' }]}
                onPress={() => setShowDivisionModal(true)}
                activeOpacity={0.8}
              >
                <Feather name="plus" size={16} color={colors.primary} />
                <Text style={[styles.addSmallBtnText, { color: colors.primary }]}>Division</Text>
              </TouchableOpacity>
            }
          />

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
                      { backgroundColor: colors.surface, borderColor: colors.border },
                      isSelected && [
                        styles.hierarchyChipActive,
                        {
                          backgroundColor: colors.primaryTint,
                          borderColor: colors.primary,
                        },
                      ],
                    ]}
                    onPress={() => setSelectedDivisionId(d._id)}
                    activeOpacity={0.7}
                  >
                    <Feather
                      name="grid"
                      size={18}
                      color={isSelected ? colors.primary : colors.textMuted}
                      style={{ marginRight: 6 }}
                    />
                    <View>
                      <Text
                        style={[
                          styles.hierarchyChipTitle,
                          { color: colors.textPrimary },
                          isSelected && {
                            color: '#0F172A',
                            fontWeight: '800',
                          },
                        ]}
                      >
                        Division {d.name}
                      </Text>
                      <Text style={[
                        styles.hierarchyChipSub, 
                        { color: colors.textMuted },
                        isSelected && { color: '#312E81' }
                      ]}>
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
        <View>
          <Divider space={spacing.md} />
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
        </View>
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
