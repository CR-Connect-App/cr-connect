import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { adminStyles as styles } from '../styles/adminStyles';

export const BulkImportModal = ({
  visible,
  onClose,
  currentCollege,
  currentBranch,
  currentDivision,
  bulkInputMode,
  setBulkInputMode,
  uploadedFileName,
  rawCSVText,
  setRawCSVText,
  bulkStudentsList,
  setBulkStudentsList,
  parseCSVText,
  handleDownloadExcelTemplate,
  handleDownloadCSVTemplate,
  handlePickFile,
  handleBulkImportStudents,
  isImporting,
}) => {
  const { colors, isDarkMode } = useTheme();
  const [showErrorDetails, setShowErrorDetails] = useState(true);

  // Derived counts
  const validStudents = bulkStudentsList.filter((s) => s.isValid && !s.isDuplicate);
  const duplicateStudents = bulkStudentsList.filter((s) => s.isDuplicate);
  const invalidStudents = bulkStudentsList.filter((s) => !s.isValid && !s.isDuplicate);

  const validCount = validStudents.length;
  const duplicateCount = duplicateStudents.length;
  const invalidCount = invalidStudents.length;
  const totalCount = bulkStudentsList.length;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.modalOverlay,
          { backgroundColor: isDarkMode ? 'rgba(0,0,0,0.75)' : 'rgba(0,0,0,0.5)' },
        ]}
      >
        <View
          style={[
            styles.bulkModalCard,
            { backgroundColor: colors.cardSolid, borderColor: colors.border },
          ]}
        >
          {/* Header */}
          <View style={styles.modalHeaderRow}>
            <View
              style={[
                styles.modalIconBadge,
                { backgroundColor: 'rgba(16, 185, 129, 0.15)' },
              ]}
            >
              <Ionicons name="cloud-upload" size={20} color="#10B981" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                📥 Bulk Import Students
              </Text>
              <Text style={[styles.modalSub, { color: colors.textSecondary }]}>
                Add multiple students from CSV or Excel (.xlsx) file
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
            {/* 1. Destination Hierarchy Breadcrumb */}
            <View
              style={[
                styles.bulkHierarchyCard,
                { backgroundColor: colors.cardSecondary, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.bulkHierarchyTitle, { color: colors.primary }]}>
                🎯 Target Destination
              </Text>
              <View style={styles.hierarchyTree}>
                <View style={styles.hierarchyTreeRow}>
                  <Text style={styles.hierarchyTreeEmoji}>🏛️</Text>
                  <Text
                    style={[
                      styles.hierarchyTreeText,
                      { color: colors.textPrimary, fontWeight: '700' },
                    ]}
                  >
                    {currentCollege?.name || 'Selected College'}
                  </Text>
                </View>
                <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                <View style={styles.hierarchyTreeRow}>
                  <Text style={styles.hierarchyTreeEmoji}>🏢</Text>
                  <Text
                    style={[
                      styles.hierarchyTreeText,
                      { color: colors.textPrimary, fontWeight: '600' },
                    ]}
                  >
                    {currentBranch?.name || 'Selected Branch'} ({currentBranch?.code || ''})
                  </Text>
                </View>
                <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                <View style={styles.hierarchyTreeRow}>
                  <Text style={styles.hierarchyTreeEmoji}>🎓</Text>
                  <Text
                    style={[
                      styles.hierarchyTreeText,
                      { color: colors.textPrimary, fontWeight: '600' },
                    ]}
                  >
                    Semester {currentDivision?.semester || 4}
                  </Text>
                </View>
                <Text style={[styles.hierarchyArrow, { color: colors.textMuted }]}>↓</Text>
                <View style={styles.hierarchyTreeRow}>
                  <Text style={styles.hierarchyTreeEmoji}>🏷️</Text>
                  <Text
                    style={[
                      styles.hierarchyTreeText,
                      { color: colors.textPrimary, fontWeight: '800' },
                    ]}
                  >
                    Division {currentDivision?.name || 'A'} (
                    {currentDivision?.academicYear || '2026-2027'})
                  </Text>
                </View>
              </View>
            </View>

            {/* 2. Format Requirements Notice */}
            <View
              style={[
                styles.bulkFormatCard,
                {
                  backgroundColor: isDarkMode
                    ? 'rgba(59, 130, 246, 0.1)'
                    : 'rgba(59, 130, 246, 0.05)',
                  borderColor: isDarkMode
                    ? 'rgba(59, 130, 246, 0.25)'
                    : 'rgba(59, 130, 246, 0.15)',
                },
              ]}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  marginBottom: 4,
                }}
              >
                <Ionicons name="document-text" size={16} color="#3B82F6" />
                <Text
                  style={[
                    styles.bulkFormatTitle,
                    { color: isDarkMode ? '#93C5FD' : '#1D4ED8' },
                  ]}
                >
                  📋 Required File Format
                </Text>
              </View>
              <Text style={[styles.bulkFormatBody, { color: colors.textSecondary }]}>
                Your CSV or Excel file must contain these columns:
              </Text>

              <View
                style={[
                  styles.csvExampleBox,
                  {
                    backgroundColor: isDarkMode ? '#0F172A' : '#F1F5F9',
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.csvExampleHeader, { color: colors.primary }]}>
                  Sr. No. | Roll No | Student Name | Gender
                </Text>
                <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>
                  1 | TY2627CPE001 | PARAG PANKAJ JAIN | Male
                </Text>
                <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>
                  2 | TY2627CPE002 | SANSKAR SATISH THORAT | Male
                </Text>
                <Text style={[styles.csvExampleLine, { color: colors.textPrimary }]}>
                  3 | TY2627CPE003 | ABHISHEK SUNIL KATE | Male
                </Text>
              </View>

              <View style={styles.bulkRulesList}>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • Do not change the column names.
                </Text>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • One student per row.
                </Text>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Gender is required</Text> (Male, Female, or Other).
                </Text>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • <Text style={{ fontWeight: '700', color: colors.textPrimary }}>No DOB / Birth Date</Text> is required.
                </Text>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • Do not add College, Branch, Semester or Division (auto-assigned from hierarchy above).
                </Text>
                <Text style={[styles.bulkRuleItem, { color: colors.textMuted }]}>
                  • Default password is set to <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Roll Number</Text> (forced change on 1st login).
                </Text>
              </View>
            </View>

            {/* 3. Actions: Download Templates & Choose File */}
            <View style={styles.bulkActionButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.bulkActionButton,
                  {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.border,
                  },
                ]}
                onPress={handleDownloadExcelTemplate}
                activeOpacity={0.8}
              >
                <Ionicons name="document" size={15} color="#10B981" />
                <Text style={[styles.bulkActionButtonText, { color: colors.textPrimary }]}>
                  Excel Template
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bulkActionButton,
                  {
                    backgroundColor: colors.cardSecondary,
                    borderColor: colors.border,
                  },
                ]}
                onPress={handleDownloadCSVTemplate}
                activeOpacity={0.8}
              >
                <Ionicons name="download-outline" size={15} color={colors.primary} />
                <Text style={[styles.bulkActionButtonText, { color: colors.textPrimary }]}>
                  CSV Template
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.bulkActionButton,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
                onPress={handlePickFile}
                activeOpacity={0.8}
              >
                <Ionicons name="folder-open" size={15} color="#FFF" />
                <Text style={[styles.bulkActionButtonText, { color: '#FFF' }]}>
                  Choose File
                </Text>
              </TouchableOpacity>
            </View>

            {/* File / Paste Mode Switcher */}
            <View
              style={[
                styles.bulkTabContainer,
                { backgroundColor: colors.cardSecondary },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.bulkTabBtn,
                  bulkInputMode === 'file' && {
                    backgroundColor: colors.cardSolid,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setBulkInputMode('file')}
              >
                <Text
                  style={[
                    styles.bulkTabBtnText,
                    {
                      color:
                        bulkInputMode === 'file'
                          ? colors.primary
                          : colors.textMuted,
                    },
                  ]}
                >
                  📄 File {uploadedFileName ? `(${uploadedFileName})` : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.bulkTabBtn,
                  bulkInputMode === 'paste' && {
                    backgroundColor: colors.cardSolid,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setBulkInputMode('paste')}
              >
                <Text
                  style={[
                    styles.bulkTabBtnText,
                    {
                      color:
                        bulkInputMode === 'paste'
                          ? colors.primary
                          : colors.textMuted,
                    },
                  ]}
                >
                  ✍️ Paste CSV / Table Text
                </Text>
              </TouchableOpacity>
            </View>

            {bulkInputMode === 'paste' && (
              <View style={{ marginBottom: 12 }}>
                <TextInput
                  style={[
                    styles.csvTextInput,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                  multiline
                  numberOfLines={6}
                  placeholder="Paste student rows here:&#10;srNo,rollNo,studentName,gender&#10;1,TY2627CPE001,PARAG PANKAJ JAIN,Male&#10;2,TY2627CPE002,SANSKAR SATISH THORAT,Male"
                  placeholderTextColor={colors.textMuted}
                  value={rawCSVText}
                  onChangeText={(t) => {
                    setRawCSVText(t);
                    setBulkStudentsList(parseCSVText(t));
                  }}
                />
              </View>
            )}

            {/* 4. Import Validation Summary Card */}
            {totalCount > 0 && (
              <View
                style={[
                  styles.bulkValidationCard,
                  { backgroundColor: colors.cardSecondary, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.bulkValidationTitle, { color: colors.textSecondary }]}>
                  📊 Import Validation Summary
                </Text>
                <View style={styles.bulkValStatRow}>
                  <View
                    style={[
                      styles.bulkValStatBadge,
                      { backgroundColor: 'rgba(16, 185, 129, 0.15)' },
                    ]}
                  >
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={[styles.bulkValStatNum, { color: '#10B981' }]}>
                      {validCount}
                    </Text>
                    <Text style={[styles.bulkValStatLabel, { color: '#10B981' }]}>
                      Valid
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.bulkValStatBadge,
                      { backgroundColor: 'rgba(245, 158, 11, 0.15)' },
                    ]}
                  >
                    <Ionicons name="alert-circle" size={16} color="#F59E0B" />
                    <Text style={[styles.bulkValStatNum, { color: '#F59E0B' }]}>
                      {duplicateCount}
                    </Text>
                    <Text style={[styles.bulkValStatLabel, { color: '#F59E0B' }]}>
                      Duplicate
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.bulkValStatBadge,
                      { backgroundColor: 'rgba(239, 68, 68, 0.15)' },
                    ]}
                  >
                    <Ionicons name="close-circle" size={16} color="#EF4444" />
                    <Text style={[styles.bulkValStatNum, { color: '#EF4444' }]}>
                      {invalidCount}
                    </Text>
                    <Text style={[styles.bulkValStatLabel, { color: '#EF4444' }]}>
                      Invalid
                    </Text>
                  </View>
                </View>

                {/* Validation Errors Expandable */}
                {(invalidCount > 0 || duplicateCount > 0) && (
                  <View style={styles.bulkErrorsContainer}>
                    <TouchableOpacity
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                      onPress={() => setShowErrorDetails(!showErrorDetails)}
                    >
                      <Text style={styles.bulkErrorsTitle}>
                        ⚠️ {invalidCount + duplicateCount} row(s) require attention:
                      </Text>
                      <Ionicons
                        name={showErrorDetails ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#EF4444"
                      />
                    </TouchableOpacity>

                    {showErrorDetails && (
                      <View style={{ marginTop: 6 }}>
                        {bulkStudentsList
                          .filter((s) => !s.isValid || s.isDuplicate)
                          .slice(0, 10)
                          .map((item, errIdx) => (
                            <Text key={errIdx} style={styles.bulkErrorItem}>
                              • Row {item.srNo} ({item.rollNo || 'No Roll'}):{' '}
                              {item.errors?.join(', ') || 'Validation error'}
                            </Text>
                          ))}
                        {bulkStudentsList.filter((s) => !s.isValid || s.isDuplicate)
                          .length > 10 && (
                          <Text style={[styles.bulkErrorItem, { fontStyle: 'italic' }]}>
                            ...and{' '}
                            {bulkStudentsList.filter((s) => !s.isValid || s.isDuplicate)
                              .length - 10}{' '}
                            more rows with errors.
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* 5. Live Preview Table */}
            {totalCount > 0 && (
              <View
                style={[
                  styles.bulkPreviewContainer,
                  { borderColor: colors.border },
                ]}
              >
                <View style={styles.bulkPreviewHeaderRow}>
                  <Text
                    style={[
                      styles.bulkPreviewTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    👥 Parsed Student Roster ({totalCount})
                  </Text>
                  <View style={styles.bulkBadgeValid}>
                    <Text style={styles.bulkBadgeValidText}>
                      {validCount} Valid
                      {duplicateCount > 0 ? ` · ${duplicateCount} Dup` : ''}
                      {invalidCount > 0 ? ` · ${invalidCount} Error` : ''}
                    </Text>
                  </View>
                </View>

                {/* Table Header Row */}
                <View
                  style={[
                    styles.bulkPreviewTableHeader,
                    {
                      backgroundColor: colors.cardSecondary,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.bulkColSr, styles.bulkTableHeaderText, { color: colors.textSecondary }]}>
                    #
                  </Text>
                  <Text style={[styles.bulkColRoll, styles.bulkTableHeaderText, { color: colors.textSecondary }]}>
                    Roll No
                  </Text>
                  <Text style={[styles.bulkColName, styles.bulkTableHeaderText, { color: colors.textSecondary }]}>
                    Student Name
                  </Text>
                  <View style={styles.bulkColGender}>
                    <Text style={[styles.bulkTableHeaderText, { color: colors.textSecondary }]}>
                      Gender
                    </Text>
                  </View>
                  <Text style={[styles.bulkTableHeaderText, { width: 56, textAlign: 'center', color: colors.textSecondary }]}>
                    Status
                  </Text>
                </View>

                {/* Table Body */}
                <ScrollView nestedScrollEnabled style={{ maxHeight: 220 }}>
                  {bulkStudentsList.map((item, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.bulkPreviewRow,
                        {
                          backgroundColor:
                            idx % 2 === 0
                              ? colors.cardSecondary
                              : 'transparent',
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.bulkColSr,
                          { color: colors.textMuted },
                        ]}
                      >
                        {item.srNo || idx + 1}
                      </Text>
                      <Text
                        style={[
                          styles.bulkColRoll,
                          { color: item.rollNo ? colors.primary : '#EF4444' },
                        ]}
                        numberOfLines={1}
                      >
                        {item.rollNo || '(Missing)'}
                      </Text>
                      <Text
                        style={[
                          styles.bulkColName,
                          { color: colors.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {item.studentName || '(Missing)'}
                      </Text>
                      <View style={styles.bulkColGender}>
                        {item.gender === 'Male' ? (
                          <View style={styles.genderBadgeMale}>
                            <Text style={[styles.genderBadgeText, { color: '#3B82F6' }]}>
                              Male
                            </Text>
                          </View>
                        ) : item.gender === 'Female' ? (
                          <View style={styles.genderBadgeFemale}>
                            <Text style={[styles.genderBadgeText, { color: '#EC4899' }]}>
                              Female
                            </Text>
                          </View>
                        ) : item.gender === 'Other' ? (
                          <View style={styles.genderBadgeOther}>
                            <Text style={[styles.genderBadgeText, { color: '#F59E0B' }]}>
                              Other
                            </Text>
                          </View>
                        ) : (
                          <View style={styles.genderBadgeInvalid}>
                            <Text style={[styles.genderBadgeText, { color: '#EF4444' }]}>
                              {item.rawGender || 'Missing'}
                            </Text>
                          </View>
                        )}
                      </View>
                      <View style={{ width: 56, alignItems: 'center' }}>
                        {item.isDuplicate ? (
                          <Text style={styles.bulkDupBadge}>Dup</Text>
                        ) : !item.isValid ? (
                          <Text style={styles.bulkInvalidBadge}>Invalid</Text>
                        ) : (
                          <Text style={styles.bulkReadyBadge}>Ready</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}
          </ScrollView>

          {/* Modal Footer Actions */}
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[
                styles.saveBtn,
                {
                  backgroundColor:
                    validCount > 0 ? '#10B981' : colors.cardSecondary,
                  opacity: validCount > 0 ? 1 : 0.5,
                },
              ]}
              onPress={handleBulkImportStudents}
              disabled={validCount === 0 || isImporting}
              activeOpacity={0.8}
            >
              {isImporting ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Text style={styles.saveBtnText}>
                  🚀 Confirm & Import ({validCount} Students)
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: colors.cardSecondary,
                  borderColor: colors.border,
                },
              ]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default BulkImportModal;
