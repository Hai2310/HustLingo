import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { colors } from '@/theme/colors';
import type { PronunciationResult } from '../data/pronunciation';
import { usePronunciationAssessment } from '../hooks/usePronunciationAssessment';
import { Notice, PButton, ui } from './PracticeUI';

type Word = PronunciationResult['words'][number];

function wordFeedback(word: Word) {
  if (word.error === 'Omission') return 'Bỏ sót';
  if (word.error === 'Insertion') return 'Đọc thêm';
  if (word.error === 'UnexpectedBreak' || word.error === 'MissingBreak') return 'Xem lại chỗ ngắt';
  if (word.error === 'Monotone') return 'Xem lại ngữ điệu';
  if (word.error === 'Mispronunciation') return 'Cần luyện';
  if (word.accuracy === null) return 'Chưa có điểm';
  return word.accuracy < 80 ? 'Cần luyện' : 'Tốt';
}

/** Sends the latest take to the scoring function only when the learner asks for it. */
export function PronunciationPanel({ exerciseId, uri }: { exerciseId: string; uri: string | null }) {
  const { isGuest, loading, user } = useAuth();
  const supported = Platform.OS === 'web' && typeof OfflineAudioContext !== 'undefined';
  const allowed = supported && !loading && !isGuest;
  const { state, assess, reset } = usePronunciationAssessment(exerciseId, allowed ? user.id : undefined);
  useEffect(() => { reset(); }, [uri]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!supported) return <Notice text="Chấm phát âm tự động hiện chỉ có trên bản web." />;
  if (loading) return null;
  if (isGuest) return <View style={{ gap: 10 }}>
    <Notice text="Đăng nhập để chấm phát âm tự động." />
    <PButton label="Đăng nhập" variant="secondary" icon="log-in-outline" onPress={() => router.push('/(auth)/signin')} />
  </View>;
  return <View style={{ gap: 10 }}>
    <Text style={ui.muted}>Khi bấm chấm, bản ghi (tối đa 20 giây) được gửi tới Azure Speech. Mỗi tài khoản có 15 lượt một ngày.</Text>
    {state.status !== 'ready' ? <PButton label={state.status === 'loading' ? 'Đang chấm…' : !uri ? 'Hãy ghi âm để chấm phát âm' : 'Chấm phát âm'} icon="analytics-outline" disabled={!uri || state.status === 'loading' || (state.status === 'error' && !state.retryable)} onPress={() => { if (uri) void assess(uri); }} /> : null}
    {state.status === 'error' ? <Notice tone="error" text={state.message} /> : null}
    {state.status === 'ready' ? <PronunciationScore key={uri} result={state.result} /> : null}
  </View>;
}

function PronunciationScore({ result }: { result: PronunciationResult }) {
  const [selection, setSelection] = useState<number | null>(null);
  const selected = selection === null ? undefined : result.words[selection];
  const metrics = [['Chính xác', result.accuracy], ['Trôi chảy', result.fluency], ['Đầy đủ', result.completeness], ['Ngữ điệu', result.prosody]] as const;
  return <View style={{ gap: 12 }} accessibilityLiveRegion="polite">
    <Text style={styles.total}>{result.score}<Text style={ui.muted}> / 100 điểm phát âm</Text></Text>
    <View style={styles.row}>{metrics.map(([label, value]) => value === null ? null : <Text key={label} style={styles.metric}>{label}: {value}</Text>)}</View>
    {result.words.length ? <>
      <Text style={ui.muted}>Chọn một từ để xem điểm từng âm.</Text>
      <View style={styles.row}>{result.words.map((word, index) => {
        const feedback = wordFeedback(word);
        return <Pressable key={index} accessibilityRole="button" accessibilityState={{ selected: selection === index }} accessibilityLabel={`${word.text}. ${feedback}`} onPress={() => setSelection(selection === index ? null : index)}
          style={[styles.word, { backgroundColor: feedback === 'Tốt' ? colors.successSoft : colors.errorSoft }, selection === index && { borderColor: colors.primary }]}>
          <Text style={styles.wordText}>{word.text}</Text>
          <Text style={ui.muted}>{word.accuracy ?? feedback}</Text>
        </Pressable>;
      })}</View>
    </> : null}
    {selected ? <View style={{ gap: 6 }}>
      <Text style={styles.wordText}>{selected.text} · {wordFeedback(selected)}</Text>
      <View style={styles.row}>{selected.phonemes.map((phoneme, index) => <Text key={index} style={styles.metric}>{phoneme.text} · {phoneme.accuracy}</Text>)}</View>
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  total: { fontSize: 34, fontWeight: '800', color: colors.primary },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { fontSize: 13, fontWeight: '700', color: colors.text, backgroundColor: colors.surfaceAlt, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  word: { minWidth: 56, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1.2, borderColor: colors.border },
  wordText: { fontSize: 15, fontWeight: '700', color: colors.text },
});
