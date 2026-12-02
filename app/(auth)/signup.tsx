import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HustLogo } from '@/components/HustLogo';
import { AuthField } from '@/components/AuthField';
import { AppButton } from '@/components/Buttons';
import { useAuth } from '@/contexts/AuthContext';
import { useSocialAuth } from '@/hooks/useSocialAuth';
import { colors } from '@/theme/colors';
import { authMessage } from '@/services/authMessages';

export default function SignUp(){
 const {signUp}=useAuth(); const social=useSocialAuth(); const[name,setName]=useState(''); const[email,setEmail]=useState(''); const[password,setPassword]=useState(''); const[confirm,setConfirm]=useState(''); const[loading,setLoading]=useState(false); const[socialLoading,setSocialLoading]=useState(false); const[socialError,setSocialError]=useState<string|null>(null);
 const[formError,setFormError]=useState(''); const[pendingEmail,setPendingEmail]=useState('');
 async function submit(){if(loading)return;const address=email.trim();if(!name.trim()||!address||!password||!confirm){setFormError('Hãy điền đầy đủ thông tin.');return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){setFormError('Hãy kiểm tra lại địa chỉ email.');return}if(password!==confirm){setFormError('Mật khẩu xác nhận chưa khớp.');return}setFormError('');try{setLoading(true);const result=await signUp(name.trim(),address,password);if(result.requiresEmailVerification){setPassword('');setConfirm('');setPendingEmail(address)}else router.replace('/(tabs)/home')}catch(e){setFormError(authMessage(e,'Không thể đăng ký. Vui lòng thử lại.'))}finally{setLoading(false)}}
 async function signUpWithGoogle(){setSocialError(null);try{setSocialLoading(true);const completed=await social.signInWithGoogle();if(completed)router.replace('/(tabs)/home')}catch(e){setSocialError(authMessage(e,'Vui lòng thử lại.'))}finally{setSocialLoading(false)}}
 if(pendingEmail)return <SafeAreaView style={styles.safe} edges={['top','bottom']}><ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}><View style={styles.page}><HustLogo size={44}/><Text style={styles.title} accessibilityRole="header">Xác nhận email</Text><Text style={styles.sub} accessibilityLiveRegion="polite">Mở hộp thư {pendingEmail} và bấm liên kết xác nhận, sau đó đăng nhập. Hãy kiểm tra cả thư rác nếu chưa thấy email.</Text><View style={styles.form}><AppButton title="Đến trang đăng nhập" onPress={()=>router.replace('/(auth)/signin')}/><AppButton title="Dùng email khác" variant="secondary" onPress={()=>setPendingEmail('')}/></View></View></ScrollView></SafeAreaView>
 return <SafeAreaView style={styles.safe} edges={['top','bottom']}><ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"><View style={styles.page}>
   <Pressable onPress={()=>router.back()} style={styles.back}><Ionicons name="arrow-back" size={20} color={colors.text}/></Pressable>
   <HustLogo size={44}/>
   <Text style={styles.title}>Tạo tài khoản</Text><Text style={styles.sub}>Tài khoản chỉ dùng để đồng bộ tiến độ. Không bắt buộc để trải nghiệm app.</Text>
   <View style={styles.form}><AuthField label="Họ và tên" value={name} onChangeText={setName}/><AuthField label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/><AuthField label="Mật khẩu" secureTextEntry value={password} onChangeText={setPassword}/><AuthField label="Xác nhận mật khẩu" secureTextEntry value={confirm} onChangeText={setConfirm}/>{formError?<Text accessibilityRole="alert" style={styles.formError}>{formError}</Text>:null}<AppButton title="Tạo tài khoản" loading={loading} onPress={submit}/></View>
   <View style={styles.or}><View style={styles.line}/><Text style={styles.orText}>hoặc</Text><View style={styles.line}/></View>
   <View style={styles.social}><AppButton title="Đăng ký bằng Google" variant="secondary" loading={socialLoading} onPress={()=>signUpWithGoogle()}/></View>
   {socialError?<Text accessibilityRole="alert" style={styles.socialError}>{socialError}</Text>:null}
   <Pressable onPress={()=>router.replace('/(tabs)/home')}><Text style={styles.guest}>Bỏ qua, vào học ngay</Text></Pressable>
 </View></ScrollView></SafeAreaView>
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:colors.background},scroll:{flex:1},scrollContent:{flexGrow:1,alignItems:'center',paddingBottom:36},page:{width:'100%',maxWidth:560,alignSelf:'center',paddingHorizontal:22,paddingTop:20,paddingBottom:36},back:{width:40,height:40,borderRadius:12,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center',marginBottom:22},title:{fontSize:30,fontWeight:'900',letterSpacing:-1,color:colors.text,marginTop:34},sub:{fontSize:12.5,lineHeight:19,color:colors.textSecondary,marginTop:6},form:{gap:13,marginTop:24},or:{flexDirection:'row',alignItems:'center',gap:10,marginVertical:20},line:{height:1,backgroundColor:colors.border,flex:1},orText:{fontSize:10,color:colors.textMuted,textTransform:'uppercase'},social:{gap:9},formError:{fontSize:12,lineHeight:18,color:colors.error},socialError:{fontSize:12,lineHeight:18,color:colors.error,marginTop:12},guest:{fontSize:12.5,fontWeight:'800',color:colors.primary,textAlign:'center',marginTop:20}}
);
