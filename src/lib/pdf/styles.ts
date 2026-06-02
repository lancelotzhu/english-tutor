import { StyleSheet } from '@react-pdf/renderer'

export const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    lineHeight: 1.6,
  },
  header: {
    marginBottom: 20,
    borderBottom: '1pt solid #333',
    paddingBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    textAlign: 'center',
    color: '#666',
  },
  passage: {
    marginBottom: 20,
    lineHeight: 2.0,
  },
  passageLine: {
    marginBottom: 4,
  },
  questionsSection: {
    marginTop: 10,
  },
  question: {
    marginBottom: 12,
  },
  questionNumber: {
    fontWeight: 'bold',
    marginRight: 4,
  },
  options: {
    marginLeft: 20,
    marginTop: 4,
  },
  option: {
    marginBottom: 2,
  },
  answerLine: {
    borderBottom: '0.5pt solid #999',
    width: 120,
    marginTop: 4,
    marginBottom: 4,
    marginLeft: 20,
  },
  phraseBox: {
    border: '1pt solid #333',
    padding: 10,
    marginBottom: 15,
  },
  phraseList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  phraseItem: {
    marginRight: 12,
    marginBottom: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#999',
  },
})
