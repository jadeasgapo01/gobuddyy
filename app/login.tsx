// app/login.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';
import { supabase } from '../lib/supabase';

const MAROON = '#8B0000';

function routeForRole(router: ReturnType<typeof useRouter>, raw?: string) {
    const role = (raw ?? '').trim().toLowerCase();
    if (role === 'buddyrunner') {
        router.replace('/buddyrunner/home');
    } else if (role === 'buddycaller') {
        router.replace('/buddycaller/home');
    } else {
        Alert.alert('Profile missing role', 'We could not determine your role.');
    }
}

/** WEB-ONLY: hide Edge/IE native password reveal/clear icons (so only the maroon eye shows) */
function HideNativePasswordEye() {
    if (Platform.OS !== 'web') return null;
    return (
        <style
            dangerouslySetInnerHTML={{
                __html: `
input[type="password"]::-ms-reveal { display: none; }
input[type="password"]::-ms-clear { display: none; }
input::-ms-reveal { display: none; }
input::-ms-clear { display: none; }`,
            }}
        />
    );
}

/** Simple error banner shown under the logo */
function ErrorBanner({ text }: { text: string }) {
    if (!text) return null;
    return (
        <View style={styles.errBanner}>
            <Ionicons name="alert-circle-outline" size={18} color={MAROON} style={{ marginRight: 8 }} />
            <Text style={styles.errBannerText}>{text}</Text>
        </View>
    );
}

export default function LoginScreen() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const isWeb = Platform.OS === 'web' || width >= 900;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);

    // NEW: banner text
    const [errorText, setErrorText] = useState('');

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Missing info', 'Please enter your email and password.');
            return;
        }

        try {
            setLoading(true);
            setErrorText(''); // clear any previous banner

            // 1) Auth
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });
            if (error) throw error;

            const uid = data.user?.id;
            if (!uid) throw new Error('No user id from auth.');

            // 2) Read role from your app profile table
            const { data: profile, error: pErr } = await supabase
                .from('users')
                .select('role')
                .eq('id', uid)
                .single();

            if (pErr) throw pErr;

            // 3) Route to the correct dashboard
            routeForRole(router, profile?.role);
        } catch (e: any) {
            const msg = String(e?.message || '');
            const isBadPwd =
                e?.status === 400 ||
                /invalid login/i.test(msg) ||
                /invalid email or password/i.test(msg) ||
                /password/i.test(msg);

            if (isBadPwd) {
                // Show banner like your screenshot
                setErrorText('Your password is incorrect');
            } else {
                // Keep your existing alert behavior for other errors
                Alert.alert('Login failed', msg || 'Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    // --------- WEB ---------
    if (isWeb) {
        return (
            <SafeAreaView style={styles.pageWeb}>
                <HideNativePasswordEye />
                <View style={styles.cardWeb}>
                    <View style={styles.headerRowWeb}>
                        {/* go to index.tsx */}
                        <TouchableOpacity onPress={() => router.replace('/')}>
                            <Ionicons name="arrow-back" size={18} color={MAROON} />
                        </TouchableOpacity>
                        <Text style={styles.headerWeb}>Welcome back!</Text>
                    </View>

                    <View style={styles.webContent}>
                        <Image source={require('../assets/images/logo.png')} style={styles.logoWeb} />

                        {/* NEW: banner under the logo */}
                        <ErrorBanner text={errorText} />

                        <Text style={styles.labelWeb}>Email address:</Text>
                        <TextInput
                            style={styles.inputWeb}
                            placeholder="Enter your email address"
                            placeholderTextColor="#aaa"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <Text style={[styles.labelWeb, { marginTop: 14 }]}>Password:</Text>
                        <View style={styles.passwordWrapWeb}>
                            <TextInput
                                style={styles.inputWeb}
                                placeholder="Enter your password"
                                placeholderTextColor="#aaa"
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity
                                style={styles.eyeIconWeb}
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={16} color={MAROON} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.nextBtnWeb, loading && { opacity: 0.65 }]}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextBtnWebText}>Login</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    // --------- MOBILE ---------
    return (
        <SafeAreaView style={styles.pageMobile}>
            <View style={styles.headerRowMobile}>
                {/* go to index.tsx */}
                <TouchableOpacity onPress={() => router.replace('/')}>
                    <Ionicons name="arrow-back" size={24} color={MAROON} />
                </TouchableOpacity>
                <Text style={styles.headerMobile}>Welcome back!</Text>
            </View>

            <View style={styles.bodyMobile}>
                <Image source={require('../assets/images/logo.png')} style={styles.logoMobile} />

                {/* NEW: banner under the logo */}
                <ErrorBanner text={errorText} />

                <Text style={styles.labelMob}>Enter your email address:</Text>
                <TextInput
                    style={styles.inputMob}
                    placeholder="Email address"
                    placeholderTextColor="#aaa"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />

                <Text style={styles.labelMob}>Enter your password:</Text>
                <View style={styles.passwordWrapMob}>
                    <TextInput
                        style={styles.inputMob}
                        placeholder="Password"
                        placeholderTextColor="#aaa"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={setPassword}
                    />
                    <TouchableOpacity style={styles.eyeIconMob} onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={MAROON} />
                    </TouchableOpacity>
                </View>

                <View style={styles.optionsRowMob}>
                    <TouchableOpacity style={styles.rememberMe} onPress={() => setRememberMe(!rememberMe)}>
                        <Ionicons name={rememberMe ? 'checkbox' : 'square-outline'} size={20} color={MAROON} />
                        <Text style={styles.rememberText}>Remember me</Text>
                    </TouchableOpacity>

                    <TouchableOpacity>
                        <Text style={styles.forgotText}>Forgot your password?</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.loginBtnMob, loading && { opacity: 0.65 }]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginTextMob}>Login</Text>}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    // ===== Web =====
    pageWeb: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 32,
    },
    cardWeb: {
        width: '100%',
        maxWidth: 680,
        height: 490,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E7B9B9',
        backgroundColor: '#fff',
        paddingHorizontal: 28,
        paddingTop: 30,
        paddingBottom: 24,
    },
    headerRowWeb: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
    },
    headerWeb: { fontSize: 16, fontWeight: '600', color: MAROON, marginLeft: 6 },
    webContent: { width: '100%', maxWidth: 440, alignSelf: 'center' },
    logoWeb: { width: 90, height: 90, alignSelf: 'center', marginVertical: 12 },
    labelWeb: { color: MAROON, fontWeight: '600', marginBottom: 6, fontSize: 13 },
    inputWeb: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        paddingHorizontal: 10,
        height: 40,
        fontSize: 14,
        color: '#000',
    },
    passwordWrapWeb: { position: 'relative', marginBottom: 25 },
    eyeIconWeb: { position: 'absolute', right: 12, top: 10 },
    nextBtnWeb: {
        marginTop: 18,
        height: 42,
        backgroundColor: MAROON,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nextBtnWebText: { color: '#fff', fontSize: 15, fontWeight: '600' },

    // ===== Mobile =====
    pageMobile: { flex: 1, backgroundColor: '#fff' },
    headerRowMobile: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 10,
    },
    headerMobile: { fontSize: 18, fontWeight: '600', color: MAROON, marginLeft: 10 },
    bodyMobile: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
    logoMobile: { width: 110, height: 110, alignSelf: 'center', marginVertical: 18 },

    // ===== Error banner (web & mobile) =====
    errBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F6D6D6', // light red similar to your screenshot
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E7B9B9',
        marginBottom: 12,
    },
    errBannerText: { color: MAROON, fontSize: 14, fontWeight: '600', flexShrink: 1 },

    labelMob: { fontWeight: '600', color: MAROON, marginBottom: 6, fontSize: 13 },
    inputMob: {
        borderWidth: 1,
        borderColor: MAROON,
        borderRadius: 8,
        paddingHorizontal: 10,
        height: 44,
        fontSize: 15,
        color: '#000',
        marginBottom: 12,
    },
    passwordWrapMob: { position: 'relative' },
    eyeIconMob: { position: 'absolute', right: 12, top: 12 },
    optionsRowMob: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
        marginBottom: 10,
    },
    rememberMe: { flexDirection: 'row', alignItems: 'center' },
    rememberText: { marginLeft: 6, fontSize: 13, color: '#444' },
    forgotText: { fontSize: 13, color: MAROON },
    loginBtnMob: {
        backgroundColor: MAROON,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 6,
    },
    loginTextMob: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
