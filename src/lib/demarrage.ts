/** Le questionnaire court reprend les premières questions de l'orientation. */
export function questionsDepart<T>(questions: T[]): T[] {
  return questions.slice(0, 3);
}

export function prochaineQuestion(ids: string[], reponses: Record<string, string>) {
  return ids.findIndex(id => !reponses[id]);
}
