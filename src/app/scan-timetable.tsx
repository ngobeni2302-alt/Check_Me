import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Header } from '../components/ui';
import { colors } from '../theme/tokens';
export default function ScanTimetable(){const [selected,setSelected]=useState(false);return <SafeAreaView edges={['top','bottom']} style={s.page}><Header subtitle="Add a photo of your timetable" title="Scan timetable"/><View style={s.drop} onTouchEnd={()=>setSelected(true)}><Text style={s.icon}>▧</Text><Text style={s.title}>{selected?'Photo selected':'Choose a timetable image'}</Text><Text style={s.meta}>Camera and photo library require Expo Image Picker.</Text></View><Button title="Create schedule from photo" onPress={()=>router.replace('/(tabs)/create' as never)}/></SafeAreaView>}
const s=StyleSheet.create({page:{flex:1,padding:22,gap:20},drop:{height:310,borderWidth:2,borderStyle:'dashed',borderColor:colors.border,borderRadius:24,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center',gap:12,padding:24},icon:{fontSize:48,color:colors.primary},title:{fontSize:18,fontWeight:'800',color:colors.text,textAlign:'center'},meta:{fontSize:13,color:colors.muted,textAlign:'center'}});
