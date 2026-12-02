import React, { useCallback, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { colors } from '@/theme/colors';
import { grammarSetSize, grammarTopicTitle, loadGrammarSet, loadGrammarTopics, type GrammarExercise } from '../data/catalog';
import { grammarQuestion } from '../engine/grammar';
import { usePracticeRequest } from '../hooks/usePracticeRequest';
import { useQuestionSet } from '../hooks/useQuestionSet';
import { useElapsed } from '../hooks/useTimer';
import { Card, ChoiceQuestionView, PButton, PracticeShell, StateView, ui } from '../components/PracticeUI';

export function GrammarScreen() {
  const params = useLocalSearchParams<{ topic?: string; page?: string }>();
  const page = /^[1-9]\d{0,4}$/.test(params.page ?? '') ? Number(params.page) : 1;
  if (params.topic) return <GrammarSet key={`${params.topic}:${page}`} topic={params.topic} page={page} />;
  return <GrammarTopics />;
}

function GrammarTopics() {
  const request = usePracticeRequest(loadGrammarTopics);
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? '32.5%' : width >= 560 ? '49%' : '100%';
  return <PracticeShell kicker="GRAMMAR" title="Luyện ngữ pháp" subtitle={`Chọn một chủ điểm, mỗi bộ ${grammarSetSize} câu điền chỗ trống.`}>
    {request.loading ? <StateView kind="loading" title="Đang tải chủ điểm…" />
      : request.error ? <StateView kind="error" title="Chưa tải được Ngữ pháp" description={request.error} action="Thử lại" onAction={request.retry} />
      : !request.data?.length ? <StateView kind="empty" title="Chưa có chủ điểm nào" description="Kho câu hỏi Ngữ pháp chưa được nạp lên Supabase." action="Thử lại" onAction={request.retry} />
      : <View style={styles.grid}>
        {request.data.map(topic => <Pressable key={topic} accessibilityRole="button" accessibilityLabel={grammarTopicTitle(topic)} onPress={() => router.push({ pathname: '/practice/grammar', params: { topic } })} style={({ pressed }) => [ui.listCard, styles.topic, { width: columns }, pressed && { opacity: .85 }]}>
          <Text style={[ui.cardTitle, { flex: 1 }]}>{grammarTopicTitle(topic)}</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.primary} />
        </Pressable>)}
      </View>}
  </PracticeShell>;
}

function GrammarSet({ topic, page }: { topic: string; page: number }) {
  const load = useCallback((signal: AbortSignal) => loadGrammarSet(topic, page, signal), [topic, page]);
  const request = usePracticeRequest(load);
  const back = () => router.replace('/practice/grammar');
  const pages = Math.max(1, Math.ceil((request.data?.total ?? 0) / grammarSetSize));
  return <PracticeShell kicker="GRAMMAR" title={grammarTopicTitle(topic)} subtitle={request.data?.total ? `Bộ ${page}/${pages} · ${request.data.total} câu` : undefined} onBack={back} backLabel="Danh sách chủ điểm">
    {request.loading ? <StateView kind="loading" title="Đang tải câu hỏi…" />
      : request.error ? <StateView kind="error" title="Chưa tải được câu hỏi" description={request.error} action="Thử lại" onAction={request.retry} />
      : !request.data?.rows.length ? <StateView kind="empty" title="Bộ này chưa có câu hỏi" action="Về danh sách" onAction={back} />
      : <GrammarQuestions topic={topic} page={page} hasNext={page < pages} rows={request.data.rows} />}
  </PracticeShell>;
}

function GrammarQuestions({ topic, page, hasNext, rows }: { topic: string; page: number; hasNext: boolean; rows: GrammarExercise[] }) {
  const questions = useMemo(() => rows.map(row => grammarQuestion(row)), [rows]);
  const set = useQuestionSet(questions);
  const timer = useElapsed(!set.submitted);
  const [linkError, setLinkError] = useState(false);
  const source = rows[0];
  return <View style={{ gap: 14 }}>
    {questions.map((question, index) => <Card key={question.id}><ChoiceQuestionView question={question} number={index + 1} selected={set.selections[question.id] ?? []} onChange={value => set.select(question.id, value)} revealed={set.submitted} /></Card>)}
    {set.submitted ? <Card tone="soft" style={{ gap: 12 }}>
      <Text style={styles.score}>{set.correctCount}/{questions.length} câu đúng</Text>
      <View style={ui.actions}>
        <PButton label="Xem phân tích" icon="stats-chart-outline" onPress={set.openResult} />
        {hasNext ? <PButton label="Bộ tiếp theo" variant="secondary" icon="arrow-forward" onPress={() => router.replace({ pathname: '/practice/grammar', params: { topic, page: String(page + 1) } })} /> : null}
        <PButton label="Làm lại" variant="secondary" icon="refresh" onPress={() => { set.reset(); timer.reset(); }} />
      </View>
    </Card> : <PButton label={set.allAnswered ? 'Nộp bài' : `Nộp bài (${set.answeredCount}/${questions.length} câu đã trả lời)`} icon="send" disabled={!set.answeredCount} onPress={() => { void set.submit({ mode: 'grammar', title: `Ngữ pháp · ${grammarTopicTitle(topic)}`, durationSeconds: timer.read(), section: topic }); }} />}
    {source ? <View style={{ gap: 4 }}>
      <Text style={ui.muted}>{source.source_license}</Text>
      {source.source_url.startsWith('https://') ? <Pressable accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(source.source_url).catch(() => setLinkError(true)); }}><Text style={styles.link}>Xem nguồn câu hỏi</Text></Pressable> : null}
      {linkError ? <Text style={ui.muted}>Không mở được đường dẫn nguồn.</Text> : null}
    </View> : null}
  </View>;
}

export default GrammarScreen;

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  topic: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60 },
  score: { fontSize: 22, fontWeight: '800', color: colors.text },
  link: { fontSize: 13, fontWeight: '700', color: colors.primary, paddingVertical: 6 },
});
