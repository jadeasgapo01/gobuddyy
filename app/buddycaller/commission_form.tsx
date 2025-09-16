// app/buddycaller/commission_form.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Alert,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

type CommissionType = { id: string; label: string; value: string };

type Category = {
    id: string;
    title: string;
    types: CommissionType[];
    isExpanded: boolean;
};

type FormData = {
    title: string;
    description: string;
    selectedTypes: string[];
    completionDate: string;
    completionTime: string;
    isMeetup: boolean;
    meetupLocation: string;
};

type Step = 'POST' | 'SUMMARY' | 'TERMS';

/* =========================
   Main Flow Component
========================= */
const CommissionFlow: React.FC = () => {
    const [step, setStep] = useState<Step>('POST');
    const isWeb = Platform.OS === 'web';
    const router = useRouter();

    // ------------ Shared Form State ------------
    const [formData, setFormData] = useState<FormData>({
        title: '',
        description: '',
        selectedTypes: [],
        completionDate: '02/14/25',
        completionTime: '12:00 PM',
        isMeetup: false,
        meetupLocation: '',
    });

    // ------------ Types & Categories ------------
    const [categories, setCategories] = useState<Category[]>([
        {
            id: 'visual-media',
            title: 'Visual Media Services',
            isExpanded: true,
            types: [
                { id: 'photography', label: 'Photography', value: 'photography' },
                { id: 'videography', label: 'Videography', value: 'videography' },
            ],
        },
        {
            id: 'graphic-design',
            title: 'Graphic Design',
            isExpanded: true,
            types: [
                { id: 'posters', label: 'Posters', value: 'posters' },
                { id: 'logos', label: 'Logos', value: 'logos' },
            ],
        },
        {
            id: 'editing',
            title: 'Editing',
            isExpanded: true,
            types: [
                { id: 'photo-editing', label: 'Photo Editing', value: 'photo-editing' },
                { id: 'video-editing', label: 'Video Editing', value: 'video-editing' },
            ],
        },
    ]);

    const toggleCategory = (categoryId: string) => {
        setCategories(prev =>
            prev.map(c => (c.id === categoryId ? { ...c, isExpanded: !c.isExpanded } : c)),
        );
    };

    const toggleCommissionType = (typeValue: string) => {
        setFormData(prev => ({
            ...prev,
            selectedTypes: prev.selectedTypes.includes(typeValue)
                ? prev.selectedTypes.filter(t => t !== typeValue)
                : [...prev.selectedTypes, typeValue],
        }));
    };

    // ------------ Date/Time ------------
    const [showCommissionTypes, setShowCommissionTypes] = useState(false);
    const [showMonthPicker, setShowMonthPicker] = useState(false);
    const [showYearPicker, setShowYearPicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const now = new Date();
    const currentMonthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const [selectedDate, setSelectedDate] = useState(now.getDate());
    const [selectedMonth, setSelectedMonth] = useState(currentMonthNames[now.getMonth()]);
    const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));
    const [selectedHour, setSelectedHour] = useState(12);
    const [selectedMinute, setSelectedMinute] = useState(0);
    const [selectedAmPm, setSelectedAmPm] = useState<'AM' | 'PM'>('PM');
    const minuteScrollRef = useRef<ScrollView>(null);

    const getMonthNumber = (m: string) =>
        ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(m) + 1;

    const getDaysInMonth = (month: string, year: string) =>
        new Date(parseInt(year), getMonthNumber(month), 0).getDate();

    const generateMonthOptions = () => {
        const months = currentMonthNames;
        const cy = new Date().getFullYear();
        const cm = new Date().getMonth();
        if (parseInt(selectedYear) === cy) return months.slice(cm);
        return months;
    };

    const generateYearOptions = () => {
        const cy = new Date().getFullYear();
        return Array.from({ length: 6 }, (_, i) => String(cy + i));
    };

    const generateHourOptions = () => Array.from({ length: 12 }, (_, i) => i + 1);
    const generateMinuteOptions = () => Array.from({ length: 60 }, (_, i) => i);

    const generateCalendarDays = () => {
        const days: (number | null)[] = [];
        const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
        const firstDay = new Date(parseInt(selectedYear), getMonthNumber(selectedMonth) - 1, 1).getDay();

        const cur = new Date();
        const cy = cur.getFullYear();
        const cm = cur.getMonth() + 1;
        const cd = cur.getDate();
        const sy = parseInt(selectedYear);
        const sm = getMonthNumber(selectedMonth);

        // leading blanks
        for (let i = 0; i < firstDay; i++) days.push(null);

        for (let d = 1; d <= daysInMonth; d++) {
            if (sy === cy && sm === cm && d < cd) {
                days.push(null);
            } else {
                days.push(d);
            }
        }

        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) days.push(i); // next-month fillers
        return days;
    };

    const updateTimeDisplay = (hour: number, minute: number, ampm: 'AM' | 'PM') => {
        const formatted = `${hour}:${minute.toString().padStart(2, '0')} ${ampm}`;
        setFormData(prev => ({ ...prev, completionTime: formatted }));
    };

    const selectDate = (d: number) => {
        const cur = new Date();
        const cy = cur.getFullYear();
        const cm = cur.getMonth() + 1;
        const cd = cur.getDate();
        const sy = parseInt(selectedYear);
        const sm = getMonthNumber(selectedMonth);
        if (sy === cy && sm === cm && d < cd) return; // disallow past
        setSelectedDate(d);
        const mNum = getMonthNumber(selectedMonth);
        const formatted = `${String(mNum).padStart(2, '0')}/${String(d).padStart(2, '0')}/${selectedYear.slice(-2)}`;
        setFormData(prev => ({ ...prev, completionDate: formatted }));
    };

    const selectMonth = (m: string) => {
        setSelectedMonth(m);
        setShowMonthPicker(false);
        const mNum = getMonthNumber(m);
        const formatted = `${String(mNum).padStart(2, '0')}/${String(selectedDate).padStart(2, '0')}/${selectedYear.slice(-2)}`;
        setFormData(prev => ({ ...prev, completionDate: formatted }));
    };

    const selectYear = (y: string) => {
        setSelectedYear(y);
        setShowYearPicker(false);

        const cur = new Date();
        if (parseInt(y) === cur.getFullYear()) {
            const idx = getMonthNumber(selectedMonth) - 1;
            if (idx < cur.getMonth()) {
                setSelectedMonth(currentMonthNames[cur.getMonth()]);
            }
        }

        const mNum = getMonthNumber(selectedMonth);
        const formatted = `${String(mNum).padStart(2, '0')}/${String(selectedDate).padStart(2, '0')}/${y.slice(-2)}`;
        setFormData(prev => ({ ...prev, completionDate: formatted }));
    };

    const selectHour = (h: number) => {
        setSelectedHour(h);
        updateTimeDisplay(h, selectedMinute, selectedAmPm);
    };
    const selectMinute = (m: number) => {
        setSelectedMinute(m);
        updateTimeDisplay(selectedHour, m, selectedAmPm);
    };
    const selectAmPm = (a: 'AM' | 'PM') => {
        setSelectedAmPm(a);
        updateTimeDisplay(selectedHour, selectedMinute, a);
    };

    // ------------ Meetup ------------
    const toggleMeetup = () => {
        setFormData(prev => ({
            ...prev,
            isMeetup: !prev.isMeetup,
            meetupLocation: !prev.isMeetup ? prev.meetupLocation : '',
        }));
    };

    // ------------ Validation + Routing ------------
    const goToSummary = () => {
        if (!formData.title.trim()) return Alert.alert('Error', 'Please enter a commission title.');
        if (!formData.description.trim())
            return Alert.alert('Error', 'Please enter a commission description.');
        if (formData.selectedTypes.length === 0)
            return Alert.alert('Error', 'Please select at least one commission type.');
        if (formData.isMeetup && !formData.meetupLocation.trim())
            return Alert.alert('Error', 'Please enter a meetup location.');
        setStep('SUMMARY');
    };

    const backToPost = () => setStep('POST');

    // ------------ Terms ------------
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [showTerms, setShowTerms] = useState(false);

    const openTerms = () => setShowTerms(true);
    const closeTerms = () => setShowTerms(false);
    const agreeTerms = () => {
        setAgreeToTerms(true);
        setShowTerms(false);
    };

    const confirmRequest = () => {
        if (!agreeToTerms) {
            Alert.alert('Error', 'Please agree to the Terms and Conditions.');
            return;
        }
        Alert.alert('Success', 'Commission request submitted successfully!');
        console.log('Final Commission Data:', formData);
    };

    /* =========================
       Screens
    ========================= */
    const renderCheckbox = (type: CommissionType) => {
        const selected = formData.selectedTypes.includes(type.value);
        return (
            <TouchableOpacity
                key={type.id}
                style={styles.checkboxContainer}
                onPress={() => toggleCommissionType(type.value)}
            >
                <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                    {selected && <Ionicons name="checkmark" size={12} color="white" />}
                </View>
                <Text style={styles.checkboxLabel}>{type.label}</Text>
            </TouchableOpacity>
        );
    };

    const CommissionTypeSection = () => (
        <View style={styles.formGroup}>
            <Text style={styles.label}>Commission Type:</Text>
            <TouchableOpacity
                style={styles.commissionTypeDropdown}
                onPress={() => setShowCommissionTypes(s => !s)}
            >
                <Text
                    style={
                        formData.selectedTypes.length > 0 ? styles.dropdownText : styles.dropdownPlaceholderText
                    }
                >
                    {formData.selectedTypes.length > 0
                        ? formData.selectedTypes.join(', ')
                        : 'Select Commission'}
                </Text>
                <Ionicons name={showCommissionTypes ? 'chevron-up' : 'chevron-down'} size={16} color="#8B2323" />
            </TouchableOpacity>

            {showCommissionTypes && (
                <View style={styles.commissionTypeContainer}>
                    {categories.map(category => (
                        <View key={category.id} style={styles.categorySection}>
                            <TouchableOpacity
                                style={styles.categoryHeader}
                                onPress={() => toggleCategory(category.id)}
                            >
                                <Ionicons
                                    name={category.isExpanded ? 'chevron-down' : 'chevron-forward'}
                                    size={16}
                                    color="#8B2323"
                                />
                                <Text style={styles.categoryTitle}>{category.title}</Text>
                            </TouchableOpacity>
                            {category.isExpanded && (
                                <View style={styles.categoryContent}>{category.types.map(renderCheckbox)}</View>
                            )}
                        </View>
                    ))}
                </View>
            )}
        </View>
    );

    const DateTimeSection = () => (
        <View style={styles.formGroup}>
            <Text style={styles.label}>Completion Date:</Text>
            <View style={styles.completionDateContainer}>
                <TouchableOpacity style={styles.dateTimeDisplay} onPress={() => setShowTimePicker(s => !s)}>
                    <Text style={styles.dateTimeText}>
                        {formData.completionDate} : {formData.completionTime}
                    </Text>
                </TouchableOpacity>

                {showTimePicker && (
                    <View style={styles.timePickerContainer}>
                        <Text style={styles.pickerTitle}>Select Time:</Text>

                        <View style={styles.timeHeadersContainer}>
                            <Text style={styles.timeHeader}>Hour</Text>
                            <Text style={styles.timeColon}>:</Text>
                            <Text style={styles.timeHeader}>Minute</Text>
                            <Text style={styles.timeHeader}>Period</Text>
                        </View>

                        <View style={styles.timeWheelsContainer}>
                            <View style={styles.timeWheel}>
                                <View style={styles.wheelContainer}>
                                    <ScrollView
                                        style={styles.wheelScrollView}
                                        showsVerticalScrollIndicator={false}
                                        snapToInterval={39}
                                        decelerationRate="fast"
                                    >
                                        {generateHourOptions().map(h => (
                                            <TouchableOpacity
                                                key={h}
                                                style={[styles.wheelOption, selectedHour === h && styles.selectedWheelOption]}
                                                onPress={() => selectHour(h)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.wheelOptionText,
                                                        selectedHour === h && styles.selectedWheelOptionText,
                                                    ]}
                                                >
                                                    {h}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            </View>

                            <View style={styles.timeWheel}>
                                <View style={styles.wheelContainer}>
                                    <ScrollView
                                        ref={minuteScrollRef}
                                        style={styles.wheelScrollView}
                                        showsVerticalScrollIndicator={false}
                                        snapToInterval={39}
                                        decelerationRate="fast"
                                    >
                                        {generateMinuteOptions().map(m => (
                                            <TouchableOpacity
                                                key={m}
                                                style={[
                                                    styles.wheelOption,
                                                    selectedMinute === m && styles.selectedWheelOption,
                                                ]}
                                                onPress={() => selectMinute(m)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.wheelOptionText,
                                                        selectedMinute === m && styles.selectedWheelOptionText,
                                                    ]}
                                                >
                                                    {String(m).padStart(2, '0')}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            </View>

                            <View style={styles.timeWheel}>
                                <View style={styles.wheelContainer}>
                                    <ScrollView
                                        style={styles.wheelScrollView}
                                        showsVerticalScrollIndicator={false}
                                        snapToInterval={39}
                                        decelerationRate="fast"
                                    >
                                        {(['AM', 'PM'] as const).map(p => (
                                            <TouchableOpacity
                                                key={p}
                                                style={[styles.wheelOption, selectedAmPm === p && styles.selectedWheelOption]}
                                                onPress={() => selectAmPm(p)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.wheelOptionText,
                                                        selectedAmPm === p && styles.selectedWheelOptionText,
                                                    ]}
                                                >
                                                    {p}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.timeSaveButton} onPress={() => setShowTimePicker(false)}>
                            <Text style={styles.timeSaveButtonText}>Save</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={styles.calendarHeader}>
                    <TouchableOpacity style={styles.monthYearSelector} onPress={() => { setShowMonthPicker(s => !s); setShowYearPicker(false); }}>
                        <Text style={styles.monthYearText}>{selectedMonth}</Text>
                        <Ionicons name="chevron-down" size={12} color="#8B2323" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.monthYearSelector} onPress={() => { setShowYearPicker(s => !s); setShowMonthPicker(false); }}>
                        <Text style={styles.monthYearText}>{selectedYear}</Text>
                        <Ionicons name="chevron-down" size={12} color="#8B2323" />
                    </TouchableOpacity>
                </View>

                {showMonthPicker && (
                    <View style={styles.pickerContainer}>
                        <Text style={styles.pickerTitle}>Select Month:</Text>
                        <View style={styles.pickerOptions}>
                            {generateMonthOptions().map(m => (
                                <TouchableOpacity
                                    key={m}
                                    style={[styles.pickerOption, selectedMonth === m && styles.selectedPickerOption]}
                                    onPress={() => selectMonth(m)}
                                >
                                    <Text
                                        style={[
                                            styles.pickerOptionText,
                                            selectedMonth === m && styles.selectedPickerOptionText,
                                        ]}
                                    >
                                        {m}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {showYearPicker && (
                    <View style={styles.pickerContainer}>
                        <Text style={styles.pickerTitle}>Select Year:</Text>
                        <View style={styles.pickerOptions}>
                            {generateYearOptions().map(y => (
                                <TouchableOpacity
                                    key={y}
                                    style={[styles.pickerOption, selectedYear === y && styles.selectedPickerOption]}
                                    onPress={() => selectYear(y)}
                                >
                                    <Text
                                        style={[
                                            styles.pickerOptionText,
                                            selectedYear === y && styles.selectedPickerOptionText,
                                        ]}
                                    >
                                        {y}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                <View style={styles.daysOfWeek}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <Text key={d} style={styles.dayText}>{d}</Text>
                    ))}
                </View>

                <View style={styles.calendarGrid}>
                    {generateCalendarDays().map((day, idx) => {
                        const isPast = day === null;
                        const isSelected = day === selectedDate && day !== null;
                        const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
                        const firstDay = new Date(parseInt(selectedYear), getMonthNumber(selectedMonth) - 1, 1).getDay();
                        const isNextMonth = day !== null && idx >= daysInMonth + firstDay;
                        return (
                            <TouchableOpacity
                                key={idx}
                                style={[
                                    styles.calendarDay,
                                    isSelected && styles.selectedDay,
                                    isNextMonth && styles.nextMonthDay,
                                    isPast && styles.disabledDay,
                                ]}
                                onPress={() => day !== null && day <= daysInMonth && selectDate(day)}
                                disabled={isPast}
                            >
                                <Text
                                    style={[
                                        styles.calendarDayText,
                                        isSelected && styles.selectedDayText,
                                        isNextMonth && styles.nextMonthDayText,
                                        isPast && styles.disabledDayText,
                                    ]}
                                >
                                    {day || ''}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
        </View>
    );

    const MeetupSection = () => (
        <View className="meetup">
            <View style={styles.formGroup}>
                <Text style={styles.label}>Scheduled Meet-up</Text>
                <View style={styles.meetupContainer}>
                    <TouchableOpacity style={styles.checkboxContainer} onPress={toggleMeetup}>
                        <View style={[styles.checkbox, formData.isMeetup && styles.checkboxSelected]}>
                            {formData.isMeetup && <Ionicons name="checkmark" size={12} color="white" />}
                        </View>
                        <Text style={styles.checkboxLabel}>Meet-up</Text>
                    </TouchableOpacity>

                    <TextInput
                        style={[styles.textInput, !formData.isMeetup && styles.disabledInput]}
                        value={formData.meetupLocation}
                        onChangeText={t => setFormData(prev => ({ ...prev, meetupLocation: t }))}
                        placeholder="Specific Location within the campus"
                        placeholderTextColor="#B8860B"
                        editable={formData.isMeetup}
                    />
                </View>
            </View>
        </View>
    );

    // ----------- Screen: Post -----------
    if (step === 'POST') {
        if (isWeb) {
            // WEB — centered overlay card with X (like errand form)
            return (
                <View style={styles.webOverlay}>
                    <View style={styles.webCard}>
                        <View style={styles.cardBody}>
                            <View style={styles.webHeaderRow}>
                                <Text style={styles.webHeaderText}>Post a Commission</Text>
                                <TouchableOpacity onPress={() => router.back()} style={styles.webHeaderClose} accessibilityRole="button">
                                    <Ionicons name="close" size={20} color="#531010" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView
                                style={{ flex: 1 }}
                                contentContainerStyle={styles.formAreaWeb}
                                showsVerticalScrollIndicator={false}
                            >
                                <View style={styles.formGroup}>
                                    <Text style={styles.label}>Commission Title:</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={formData.title}
                                        onChangeText={text => setFormData(prev => ({ ...prev, title: text }))}
                                        placeholder="Enter commission title"
                                        placeholderTextColor="#B8860B"
                                    />
                                </View>

                                <View style={styles.formGroup}>
                                    <Text style={styles.label}>Commission Description:</Text>
                                    <TextInput
                                        style={[styles.textInput, styles.textArea]}
                                        value={formData.description}
                                        onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
                                        placeholder="Enter commission description"
                                        placeholderTextColor="#B8860B"
                                        multiline
                                        numberOfLines={4}
                                        textAlignVertical="top"
                                    />
                                </View>

                                <CommissionTypeSection />
                                <DateTimeSection />
                                <MeetupSection />

                                {/* Web-style submit inside the card, like errand form */}
                                <TouchableOpacity style={styles.submitBtnWeb} onPress={goToSummary}>
                                    <Text style={styles.submitTextWeb}>Confirm Commission</Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                </View>
            );
        }

        // MOBILE — unchanged
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity>
                            <Ionicons name="chevron-back" size={20} color="#333" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Post a Commission</Text>
                    </View>
                    <View style={styles.divider} />
                </View>

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Commission Title:</Text>
                        <TextInput
                            style={styles.textInput}
                            value={formData.title}
                            onChangeText={text => setFormData(prev => ({ ...prev, title: text }))}
                            placeholder="Enter commission title"
                            placeholderTextColor="#B8860B"
                        />
                    </View>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Commission Description:</Text>
                        <TextInput
                            style={[styles.textInput, styles.textArea]}
                            value={formData.description}
                            onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
                            placeholder="Enter commission description"
                            placeholderTextColor="#B8860B"
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    <CommissionTypeSection />
                    <DateTimeSection />
                    <MeetupSection />
                </ScrollView>

                <View style={styles.buttonSection}>
                    <TouchableOpacity style={styles.confirmButton} onPress={goToSummary}>
                        <Text style={styles.confirmButtonText}>Confirm Commission</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // ----------- Screen: Summary (+ Terms popup) -----------
    const formatCompletionDateTime = () => {
        if (!formData.completionDate || !formData.completionTime) return 'Not specified';
        try {
            const [mm, dd, yy] = formData.completionDate.split('/');
            const fullYear = 2000 + parseInt(yy);
            const date = new Date(fullYear, parseInt(mm) - 1, parseInt(dd));
            const monthNames = currentMonthNames;
            const nice = `${monthNames[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
            return `${nice} - ${formData.completionTime}`;
        } catch {
            return `${formData.completionDate} - ${formData.completionTime}`;
        }
    };

    if (step === 'SUMMARY') {
        if (isWeb) {
            // WEB — summary as a centered card with X, matching errand form
            return (
                <View style={styles.webOverlay}>
                    <View style={styles.webCard}>
                        <View style={styles.cardBody}>
                            <View style={styles.webHeaderRow}>
                                <Text style={styles.webHeaderText}>Commission Request Summary</Text>
                                <TouchableOpacity onPress={() => router.back()} style={styles.webHeaderClose} accessibilityRole="button">
                                    <Ionicons name="close" size={20} color="#531010" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>
                                <View style={styles.summaryCard}>
                                    <View style={styles.summaryItem}>
                                        <Text style={styles.summaryLabel}>Commission Title:</Text>
                                        <Text style={styles.summaryValue}>{formData.title || ''}</Text>
                                    </View>

                                    <View style={styles.summaryItem}>
                                        <Text style={styles.summaryLabel}>Commission Description:</Text>
                                        <Text style={styles.summaryDescription}>{formData.description || ''}</Text>
                                    </View>

                                    <View style={styles.summaryItem}>
                                        <Text style={styles.summaryLabel}>Commission Type:</Text>
                                        <Text style={styles.summaryValue}>
                                            {formData.selectedTypes && formData.selectedTypes.length
                                                ? formData.selectedTypes.join(', ')
                                                : ''}
                                        </Text>
                                    </View>

                                    <View style={styles.summaryItem}>
                                        <Text style={styles.summaryLabel}>Completion Date:</Text>
                                        <Text style={styles.summaryValue}>{formatCompletionDateTime()}</Text>
                                    </View>

                                    {formData.isMeetup && (
                                        <View style={styles.summaryItem}>
                                            <Text style={styles.summaryLabel}>Scheduled Meet-up:</Text>
                                            <Text style={styles.summaryValue}>{formData.meetupLocation || ''}</Text>
                                        </View>
                                    )}
                                </View>

                                <View style={styles.termsContainer}>
                                    <TouchableOpacity style={styles.checkboxContainer} onPress={openTerms}>
                                        <View style={[styles.checkbox, agreeToTerms && styles.checkboxSelected]}>
                                            {agreeToTerms && <Ionicons name="checkmark" size={12} color="white" />}
                                        </View>
                                        <View style={styles.termsTextContainer}>
                                            <Text style={styles.termsText}>I acknowledge that I have read and agree to GoBuddy's </Text>
                                            <Text style={styles.termsLink}>Terms and Conditions</Text>
                                        </View>
                                    </TouchableOpacity>
                                </View>

                                <TouchableOpacity style={styles.submitBtnWeb} onPress={confirmRequest}>
                                    <Text style={styles.submitTextWeb}>Confirm Request</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.submitBtnWeb, { backgroundColor: '#fff', borderWidth: 1, borderColor: '#8B2323', marginTop: 8 }]} onPress={backToPost}>
                                    <Text style={[styles.submitTextWeb, { color: '#8B2323' }]}>Go back and edit</Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>

                    {showTerms && (
                        <TermsAndConditionsModal onAgree={agreeTerms} onClose={closeTerms} />
                    )}
                </View>
            );
        }

        // MOBILE summary (unchanged)
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: '#f0f0f0' }]}>
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        <Ionicons name="person" size={20} color="#8B2323" />
                        <Text style={[styles.headerTitle, { color: '#8B2323' }]}>Commission Request Summary</Text>
                    </View>
                    <View style={styles.divider} />
                </View>

                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Commission Title:</Text>
                            <Text style={styles.summaryValue}>{formData.title || ''}</Text>
                        </View>

                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Commission Description:</Text>
                            <Text style={styles.summaryDescription}>{formData.description || ''}</Text>
                        </View>

                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Commission Type:</Text>
                            <Text style={styles.summaryValue}>
                                {formData.selectedTypes && formData.selectedTypes.length
                                    ? formData.selectedTypes.join(', ')
                                    : ''}
                            </Text>
                        </View>

                        <View style={styles.summaryItem}>
                            <Text style={styles.summaryLabel}>Completion Date:</Text>
                            <Text style={styles.summaryValue}>{formatCompletionDateTime()}</Text>
                        </View>

                        {formData.isMeetup && (
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryLabel}>Scheduled Meet-up:</Text>
                                <Text style={styles.summaryValue}>{formData.meetupLocation || ''}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.termsContainer}>
                        <TouchableOpacity style={styles.checkboxContainer} onPress={openTerms}>
                            <View style={[styles.checkbox, agreeToTerms && styles.checkboxSelected]}>
                                {agreeToTerms && <Ionicons name="checkmark" size={12} color="white" />}
                            </View>
                            <View style={styles.termsTextContainer}>
                                <Text style={styles.termsText}>I acknowledge that I have read and agree to GoBuddy's </Text>
                                <Text style={styles.termsLink}>Terms and Conditions</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                <View style={styles.actionButtonsContainer}>
                    <TouchableOpacity style={styles.confirmRequestButton} onPress={confirmRequest}>
                        <Text style={styles.confirmRequestText}>Confirm Request</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.goBackButton} onPress={backToPost}>
                        <Text style={styles.goBackText}>Go back and edit</Text>
                    </TouchableOpacity>
                </View>

                {showTerms && (
                    <TermsAndConditionsModal onAgree={agreeTerms} onClose={closeTerms} />
                )}
            </SafeAreaView>
        );
    }

    return null;
};

/* =========================
   Terms & Conditions Modal
========================= */
const TermsAndConditionsModal: React.FC<{ onAgree: () => void; onClose: () => void }> = ({
    onAgree,
    onClose,
}) => {
    return (
        <View style={tac.modalOverlay}>
            <View style={tac.modalContainer}>
                <View style={tac.modalHeaderRow}>
                    <Text style={tac.modalTitle}>Terms and Conditions</Text>
                    <TouchableOpacity onPress={onClose} style={tac.modalClose} accessibilityRole="button">
                        <Ionicons name="close" size={20} color="#531010" />
                    </TouchableOpacity>
                </View>

                <ScrollView style={tac.modalContent} showsVerticalScrollIndicator={false}>
                    <View style={tac.modalTextContainer}>
                        <Text style={tac.sectionTitle}>1. Acceptance of Terms</Text>
                        <Text style={tac.modalText}>
                            By using GoBuddy's services, you agree to be bound by these Terms and Conditions. If
                            you do not agree to these terms, please do not use our services.
                        </Text>

                        <Text style={tac.sectionTitle}>2. Responsibilities</Text>
                        <Text style={tac.modalText}>
                            Provide accurate details, respect delivery schedules, and comply with policies and local laws.
                        </Text>

                        <Text style={tac.sectionTitle}>3. Payments & Issues</Text>
                        <Text style={tac.modalText}>
                            Payments follow app policy. For disputes or cancellations, use in-app support and refund rules.
                        </Text>
                    </View>
                </ScrollView>

                <View style={tac.modalFooterRow}>
                    <TouchableOpacity style={tac.cancelOutline} onPress={onClose} activeOpacity={0.9}>
                        <Text style={tac.cancelOutlineText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={tac.agreeSolid} onPress={onAgree} activeOpacity={0.9}>
                        <Text style={tac.agreeSolidText}>Agree</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

/* =========================
   Styles
========================= */
const styles = StyleSheet.create({
    // ---------- WEB overlay & card (matches errand form look) ----------
    webOverlay: {
        position: 'fixed' as any,
        top: 0, right: 0, bottom: 0, left: 0,
        backgroundColor: 'rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        zIndex: 99999,
    },
    webCard: {
        width: 430,
        maxWidth: 430,
        height: '90vh' as any,
        maxHeight: '90vh' as any,
        backgroundColor: '#FAF6F5',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5C8C5',
        overflow: 'hidden',
        display: 'flex',
    },
    cardBody: { flex: 1, padding: 16 },

    webHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 2,
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    webHeaderText: { fontSize: 18, fontWeight: '700', color: '#531010' },
    webHeaderClose: {
        width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    },

    formAreaWeb: { paddingBottom: 16 },

    submitBtnWeb: {
        marginTop: 12,
        backgroundColor: '#8B2323',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    submitTextWeb: { color: 'white', fontWeight: '700' },

    // ---------- Existing mobile styles (unchanged) ----------
    container: { flex: 1, backgroundColor: 'white', width: '100%', height: '100%' },
    header: { backgroundColor: 'white', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
    headerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    headerTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
    divider: { height: 1, backgroundColor: '#e0e0e0', marginTop: 12 },
    scrollView: { flex: 1, backgroundColor: 'white' },

    formGroup: { paddingHorizontal: 16, paddingVertical: 8, gap: 6 },
    label: { fontSize: 14, fontWeight: '500', color: '#333', marginBottom: 4 },
    textInput: {
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 4,
        fontSize: 14,
        color: '#333',
        backgroundColor: 'white',
        height: 44,
    },
    textArea: { minHeight: 80, height: 80, textAlignVertical: 'top' },

    commissionTypeDropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 4,
        backgroundColor: 'white',
        height: 44,
    },
    dropdownText: { fontSize: 14, color: '#333', flex: 1 },
    dropdownPlaceholderText: { fontSize: 14, color: '#999', flex: 1 },

    commissionTypeContainer: {
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 4,
        backgroundColor: 'white',
        padding: 12,
        marginTop: 8,
    },
    categorySection: { marginBottom: 12 },
    categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
    categoryTitle: { fontSize: 13, fontWeight: '600', color: '#333' },
    categoryContent: { marginLeft: 16, marginTop: 8, gap: 6 },

    checkboxContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    checkbox: {
        width: 16,
        height: 16,
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 2,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: { backgroundColor: '#8B2323' },
    checkboxLabel: { fontSize: 13, color: '#333' },

    completionDateContainer: {
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 4,
        backgroundColor: 'white',
        padding: 12,
    },
    dateTimeDisplay: { marginBottom: 12 },
    dateTimeText: { fontSize: 14, color: '#8B2323', fontWeight: '500' },

    calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    monthYearSelector: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    monthYearText: { fontSize: 14, color: '#8B2323', fontWeight: '500' },

    daysOfWeek: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    dayText: { fontSize: 12, color: '#8B2323', fontWeight: '500', textAlign: 'center', flex: 1 },

    calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    calendarDay: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    selectedDay: { backgroundColor: '#8B2323', borderRadius: 4 },
    nextMonthDay: { opacity: 0.5 },
    calendarDayText: { fontSize: 12, color: '#8B2323', textAlign: 'center' },
    selectedDayText: { color: 'white', fontWeight: '600' },
    nextMonthDayText: { color: '#999' },
    disabledDay: { backgroundColor: '#f5f5f5', opacity: 0.3 },
    disabledDayText: { color: '#ccc' },

    pickerContainer: { backgroundColor: '#f9f9f9', borderRadius: 4, padding: 8, marginBottom: 8 },
    pickerTitle: { fontSize: 12, color: '#8B2323', fontWeight: '600', marginBottom: 8 },
    pickerOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
    pickerOption: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#8B2323',
    },
    selectedPickerOption: { backgroundColor: '#8B2323' },
    pickerOptionText: { fontSize: 12, color: '#8B2323' },
    selectedPickerOptionText: { color: 'white' },

    timePickerContainer: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 16,
        marginTop: 8,
        borderWidth: 2,
        borderColor: '#8B2323',
        maxHeight: 250,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        elevation: 5,
    },
    timeHeadersContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 20,
    },
    timeHeader: { fontSize: 14, color: '#8B2323', fontWeight: '600' },
    timeColon: { fontSize: 14, color: '#8B2323', fontWeight: '600' },
    timeWheelsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 8 },
    timeWheel: { flex: 1, alignItems: 'center', marginHorizontal: 4 },
    wheelContainer: { height: 120, width: 70 },
    wheelScrollView: {
        height: 120,
        width: 70,
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 8,
        backgroundColor: '#f9f9f9',
        elevation: 2,
    },
    wheelOption: {
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 2,
        borderRadius: 4,
        backgroundColor: 'transparent',
    },
    selectedWheelOption: { backgroundColor: '#f0f0f0', borderWidth: 1, borderColor: '#8B2323' },
    wheelOptionText: { fontSize: 16, color: '#8B2323', fontWeight: '500' },
    selectedWheelOptionText: { color: '#8B2323', fontWeight: '600' },
    timeSaveButton: { backgroundColor: 'transparent', alignItems: 'center', marginTop: 16, paddingVertical: 8 },
    timeSaveButtonText: { color: '#8B2323', fontSize: 16, fontWeight: '600' },

    meetupContainer: {
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 4,
        backgroundColor: 'white',
        padding: 12,
        gap: 12,
    },

    buttonSection: { backgroundColor: '#8B2323', padding: 16 },
    confirmButton: { backgroundColor: 'white', paddingVertical: 12, borderRadius: 6, alignItems: 'center', height: 48, justifyContent: 'center' },
    confirmButtonText: { color: '#8B2323', fontSize: 15, fontWeight: '600' },

    // Summary
    summaryCard: {
        backgroundColor: 'white',
        margin: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#8B2323',
        padding: 16,
        elevation: 3,
    },
    summaryItem: { marginBottom: 12 },
    summaryLabel: { fontSize: 14, fontWeight: '600', color: '#8B2323', marginBottom: 4 },
    summaryValue: { fontSize: 14, color: '#8B2323', lineHeight: 20 },
    summaryDescription: { fontSize: 14, color: '#666', lineHeight: 20 },

    termsContainer: { margin: 16, marginTop: 8 },
    termsTextContainer: { flexDirection: 'row', flexWrap: 'wrap', flex: 1 },
    termsText: { fontSize: 12, color: '#666', lineHeight: 16 },
    termsLink: { fontSize: 12, color: '#8B2323', textDecorationLine: 'underline', lineHeight: 16 },

    actionButtonsContainer: { backgroundColor: 'white', padding: 16, gap: 12 },
    confirmRequestButton: {
        backgroundColor: '#8B2323',
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
        height: 48,
        justifyContent: 'center',
    },
    confirmRequestText: { color: 'white', fontSize: 15, fontWeight: '600' },
    goBackButton: {
        backgroundColor: 'white',
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
        height: 48,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#8B2323',
    },
    goBackText: { color: '#8B2323', fontSize: 15, fontWeight: '600' },

    disabledInput: { backgroundColor: '#f9f9f9', color: '#999' },
});

/* Terms modal styles */
const tac = StyleSheet.create({
    modalOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 100000,
        padding: 12,
    },
    modalContainer: {
        backgroundColor: '#FAF6F5',
        borderRadius: 12,
        width: 560,
        maxWidth: '95%',
        maxHeight: '85%',
        borderWidth: 1,
        borderColor: '#E5C8C5',
        overflow: 'hidden',
    },
    modalHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#E5C8C5',
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: '#531010' },
    modalClose: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },

    modalContent: { paddingHorizontal: 16, paddingVertical: 12 },
    modalTextContainer: { paddingBottom: 10 },
    modalText: { fontSize: 14, color: '#531010', lineHeight: 20, marginBottom: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#531010', marginTop: 8, marginBottom: 8 },

    modalFooterRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#E5C8C5',
    },
    cancelOutline: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#8B2323',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 18,
    },
    cancelOutlineText: { color: '#8B2323', fontWeight: '700' },
    agreeSolid: {
        backgroundColor: '#8B2323',
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 18,
    },
    agreeSolidText: { color: '#fff', fontWeight: '700' },
});

export default CommissionFlow;
