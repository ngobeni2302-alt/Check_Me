import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Header } from '../components/ui';
import { colors } from '../theme/tokens';
export default function VoiceNote(){const [recording,setRecording]=useState(false);const [ready,setReady]=useState(false);return <SafeAreaView edges={['top','bottom']} style={s.page}><Header subtitle="Up to 2 minutes" title="Voice note"/><Card style={s.card}><Text style={s.mic}>◉</Text><Text style={s.white}>{ready?'Recording ready to preview':'Tell us what your schedule looks like'}</Text><Text style={s.hint}>Audio recording needs the Expo audio module.</Text>{ready&&<Text style={s.play}>▶  Preview recording</Text>}<Button title={recording?'Stop recording':'Start recording'} onPress={()=>{setRecording(v=>!v);setReady(!recording)}}/></Card>{ready&&<Button title="Create schedule from recording" onPress={()=>router.replace('/(tabs)/create' as never)}/>}</SafeAreaView>}
const s=StyleSheet.create({page:{flex:1,padding:22,gap:18},card:{backgroundColor:colors.dark,borderColor:colors.dark,alignItems:'center',paddingVertical:34},mic:{fontSize:52,color:colors.primary},white:{fontSize:18,fontWeight:'700',textAlign:'center',color:'white'},hint:{fontSize:13,color:'#c9c0b7',textAlign:'center'},play:{color:'white',padding:8}});
