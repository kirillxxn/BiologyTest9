/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from 'react'
import Question from '../Question/Question'
import { questions } from '../../data/questions'
import type {
	TestState,
	UserAnswer,
	Question as QuestionType,
} from '../../types/test'
import styles from './TestComponent.module.css'

const TestComponent: React.FC = () => {
	const [testState, setTestState] = useState<TestState>({
		currentQuestion: 0,
		answers: {},
		showResults: false,
		timeSpent: 0,
		mode: 'test',
		mistakeQuestions: [],
	})

	const [showAnswers, setShowAnswers] = useState<boolean>(false)
	const testContainerRef = useRef<HTMLDivElement>(null)

	const scrollToTop = () => {
		if (testContainerRef.current) {
			testContainerRef.current.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			})
		} else {
			window.scrollTo({ top: 0, behavior: 'smooth' })
		}
	}

	useEffect(() => {
		scrollToTop()
	}, [testState.currentQuestion])

	useEffect(() => {
		if (testState.showResults) {
			scrollToTop()
		}
	}, [testState.showResults])

	useEffect(() => {
		if (!testState.showResults) {
			const timer = setInterval(() => {
				setTestState(prev => ({
					...prev,
					timeSpent: prev.timeSpent + 1,
				}))
			}, 1000)
			return () => clearInterval(timer)
		}
	}, [testState.showResults])

	const getCurrentQuestion = () => {
		if (testState.mode === 'mistakes') {
			return questions[testState.mistakeQuestions[testState.currentQuestion]]
		}
		return questions[testState.currentQuestion]
	}

	const getTotalQuestions = () => {
		if (testState.mode === 'mistakes') {
			return testState.mistakeQuestions.length
		}
		return questions.length
	}

	const getQuestionAnswer = (question: QuestionType): any => {
		const questionIndex = questions.findIndex(q => q.id === question.id)
		const answer = testState.answers[questionIndex]

		if (question.type === 'multiple-select') {
			return answer?.answer || []
		} else {
			const correctAnswer = question.correctAnswer
			return answer?.answer || (correctAnswer.length === 2 ? [0, 0] : [0, 0, 0])
		}
	}

	const handleAnswer = (answer: any) => {
		const currentQuestionData = getCurrentQuestion()
		const questionIndex =
			testState.mode === 'mistakes'
				? testState.mistakeQuestions[testState.currentQuestion]
				: testState.currentQuestion

		let isCorrect: boolean

		if (currentQuestionData.type === 'multiple-select') {
			const userAnswer = answer as number[]
			const correctAnswer = currentQuestionData.correctAnswer as number[]

			// Проверяем без учёта порядка
			const sortedUserAnswer = [...userAnswer].sort((a, b) => a - b)
			const sortedCorrectAnswer = [...correctAnswer].sort((a, b) => a - b)

			isCorrect =
				JSON.stringify(sortedUserAnswer) === JSON.stringify(sortedCorrectAnswer)
		} else {
			// Для matching вопросов
			const correctAnswer = currentQuestionData.correctAnswer
			isCorrect = JSON.stringify(answer) === JSON.stringify(correctAnswer)
		}

		setTestState(prev => ({
			...prev,
			answers: {
				...prev.answers,
				[questionIndex]: {
					answer,
					isCorrect,
				},
			},
		}))
	}

	const nextQuestion = () => {
		const total = getTotalQuestions()
		if (testState.currentQuestion < total - 1) {
			setTestState(prev => ({
				...prev,
				currentQuestion: prev.currentQuestion + 1,
			}))
		} else {
			if (testState.mode === 'test') {
				calculateResults()
			} else {
				setTestState(prev => ({
					...prev,
					showResults: true,
				}))
			}
		}
	}

	const prevQuestion = () => {
		if (testState.currentQuestion > 0) {
			setTestState(prev => ({
				...prev,
				currentQuestion: prev.currentQuestion - 1,
			}))
		}
	}

	const goToQuestion = (index: number) => {
		setTestState(prev => ({
			...prev,
			currentQuestion: index,
		}))
	}

	const calculateResults = () => {
		const mistakes: number[] = []

		questions.forEach((_, index) => {
			const answer = testState.answers[index]
			if (!answer || !answer.isCorrect) {
				mistakes.push(index)
			}
		})

		setTestState(prev => ({
			...prev,
			showResults: true,
			mistakeQuestions: mistakes,
		}))
	}

	const startMistakesReview = () => {
		if (testState.mistakeQuestions.length === 0) {
			alert('У вас нет ошибок для повторения! 🎉')
			return
		}

		setTestState({
			currentQuestion: 0,
			answers: {},
			showResults: false,
			timeSpent: 0,
			mode: 'mistakes',
			mistakeQuestions: testState.mistakeQuestions,
		})
		setShowAnswers(false)
	}

	const restartTest = () => {
		setTestState({
			currentQuestion: 0,
			answers: {},
			showResults: false,
			timeSpent: 0,
			mode: 'test',
			mistakeQuestions: [],
		})
		setShowAnswers(false)
	}

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${mins}:${secs < 10 ? '0' : ''}${secs}`
	}

	const toggleShowAnswers = () => {
		setShowAnswers(prev => !prev)
	}

	const getQuestionStatus = (
		index: number
	): 'correct' | 'incorrect' | 'unanswered' | 'current' => {
		let questionIndex: number

		if (testState.mode === 'mistakes') {
			questionIndex = testState.mistakeQuestions[index]
		} else {
			questionIndex = index
		}

		if (index === testState.currentQuestion) return 'current'

		const answer = testState.answers[questionIndex]
		if (!answer) return 'unanswered'
		return answer.isCorrect ? 'correct' : 'incorrect'
	}

	const getQuestionNumber = (index: number): number => {
		if (testState.mode === 'mistakes') {
			return testState.mistakeQuestions[index] + 1
		}
		return index + 1
	}

	const renderQuestionGrid = () => {
		const totalQuestions = getTotalQuestions()

		return (
			<div className={styles.questionGrid}>
				{Array.from({ length: totalQuestions }, (_, index) => (
					<button
						key={index}
						onClick={() => goToQuestion(index)}
						className={`
							${styles.questionButton} 
							${styles[getQuestionStatus(index)]}
						`}
						title={`Вопрос ${getQuestionNumber(index)}`}
					>
						{getQuestionNumber(index)}
					</button>
				))}
			</div>
		)
	}

	const renderMultipleSelectAnswerComparison = (
		question: QuestionType,
		userAnswer: UserAnswer,
		isCorrect: boolean
	) => {
		if (question.type !== 'multiple-select') return null

		const userAnswerArray = (userAnswer?.answer as number[]) || []
		const correctAnswer = question.correctAnswer as number[]

		return (
			<div className={styles.multipleSelectComparison}>
				<div className={styles.comparisonRow}>
					<div className={styles.comparisonColumn}>
						<strong className={styles.comparisonLabel}>Ваш ответ:</strong>
						<div className={styles.answerBadges}>
							{userAnswerArray.length > 0 ? (
								userAnswerArray.map(num => (
									<span
										key={num}
										className={`
											${styles.answerBadge} 
											${!correctAnswer.includes(num) ? styles.wrongBadge : ''}
										`}
									>
										{num}
									</span>
								))
							) : (
								<span className={styles.noAnswerText}>— Не отвечено</span>
							)}
						</div>
					</div>

					{(!isCorrect || !userAnswer) && (
						<div className={styles.comparisonColumn}>
							<strong
								className={`${styles.comparisonLabel} ${styles.correctLabel}`}
							>
								Правильный ответ:
							</strong>
							<div className={styles.answerBadges}>
								{correctAnswer.map(value => (
									<span
										key={value}
										className={`${styles.answerBadge} ${styles.correctBadge}`}
									>
										{value}
									</span>
								))}
							</div>
						</div>
					)}
				</div>
			</div>
		)
	}

	const renderMatchingAnswerComparison = (
		question: QuestionType,
		userAnswer: UserAnswer,
		isCorrect: boolean
	) => {
		if (question.type !== 'matching') return null

		const isTwoAnswer = question.correctAnswer.length === 2
		const answerLabels = isTwoAnswer ? ['А', 'Б'] : ['А', 'Б', 'В']
		const columns = isTwoAnswer ? 2 : 3

		return (
			<div className={styles.matchingComparison}>
				<div className={styles.comparisonRow}>
					<div className={styles.comparisonColumn}>
						<strong className={styles.comparisonLabel}>Ваш ответ:</strong>
						<div className={styles.matchingTable} data-columns={columns}>
							<div className={styles.tableHeader}>
								{answerLabels.map(label => (
									<div key={label} className={styles.tableCell}>
										{label}
									</div>
								))}
							</div>
							<div className={styles.tableRow}>
								{((userAnswer?.answer as number[]) || []).map(
									(value: number, index: number) => (
										<div
											key={index}
											className={`
											${styles.tableCell} 
											${!isCorrect && value !== question.correctAnswer[index] ? styles.wrongCell : ''}
										`}
										>
											{value || '—'}
										</div>
									)
								)}
							</div>
						</div>
					</div>

					{(!isCorrect || !userAnswer) && (
						<div className={styles.comparisonColumn}>
							<strong
								className={`${styles.comparisonLabel} ${styles.correctLabel}`}
							>
								Правильный ответ:
							</strong>
							<div className={styles.matchingTable} data-columns={columns}>
								<div className={styles.tableHeader}>
									{answerLabels.map(label => (
										<div key={label} className={styles.tableCell}>
											{label}
										</div>
									))}
								</div>
								<div className={styles.tableRow}>
									{question.correctAnswer.map(
										(value: number, index: number) => (
											<div
												key={index}
												className={`${styles.tableCell} ${styles.correctCell}`}
											>
												{value}
											</div>
										)
									)}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		)
	}

	if (testState.showResults) {
		const total = questions.length
		const correct = total - testState.mistakeQuestions.length
		const percentage = Math.round((correct / total) * 100)

		return (
			<div className={styles.resultsContainer} ref={testContainerRef}>
				<div className={styles.resultsHeader}>
					<h2 className={styles.resultsTitle}>Результаты теста</h2>
					<div className={styles.resultsStats}>
						<div className={styles.statItem}>
							<span className={styles.statLabel}>Правильных ответов:</span>
							<span className={styles.statValue}>
								{correct} из {total}
							</span>
						</div>
						<div className={styles.statItem}>
							<span className={styles.statLabel}>Процент выполнения:</span>
							<span
								className={styles.statValue}
								style={{
									color:
										percentage >= 80
											? '#27ae60'
											: percentage >= 60
											? '#f39c12'
											: '#e74c3c',
								}}
							>
								{percentage}%
							</span>
						</div>
						<div className={styles.statItem}>
							<span className={styles.statLabel}>Время выполнения:</span>
							<span className={styles.statValue}>
								{formatTime(testState.timeSpent)}
							</span>
						</div>
						<div className={styles.statItem}>
							<span className={styles.statLabel}>Ошибок:</span>
							<span className={styles.statValue}>
								{testState.mistakeQuestions.length}
							</span>
						</div>
					</div>
				</div>

				<div className={styles.resultsActions}>
					{testState.mistakeQuestions.length > 0 && (
						<button
							onClick={startMistakesReview}
							className={styles.mistakesButton}
						>
							Проработать ошибки
						</button>
					)}
					<button
						onClick={toggleShowAnswers}
						className={styles.showAnswersButton}
					>
						{showAnswers ? 'Скрыть ответы' : 'Показать ответы'}
					</button>

					<button onClick={restartTest} className={styles.restartButton}>
						Начать заново
					</button>
				</div>

				{showAnswers && (
					<div className={styles.answersReview}>
						<h3 className={styles.answersTitle}>Проверка ответов</h3>
						<div className={styles.answersList}>
							{questions.map((question, index) => {
								const userAnswer = testState.answers[index]
								const isCorrect = userAnswer?.isCorrect
								const isMistake = testState.mistakeQuestions.includes(index)

								return (
									<div
										key={question.id}
										className={`${styles.answerItem} ${
											isMistake ? styles.mistakeItem : ''
										}`}
									>
										<div className={styles.answerHeader}>
											<span className={styles.questionNumber}>
												Вопрос {index + 1}
											</span>
											<span
												className={`
													${styles.answerStatus} 
													${
														userAnswer
															? isCorrect
																? styles.correctStatus
																: styles.incorrectStatus
															: styles.unansweredStatus
													}
												`}
											>
												{userAnswer
													? isCorrect
														? '✓ Правильно'
														: '✗ Неправильно'
													: 'Не отвечено'}
											</span>
										</div>

										<div className={styles.questionText}>{question.text}</div>

										{question.type === 'multiple-select' && (
											<div className={styles.optionsPreview}>
												{question.options.map((option, idx) => (
													<div key={idx} className={styles.optionPreview}>
														<span className={styles.optionNumber}>
															{idx + 1})
														</span>
														<span className={styles.optionText}>{option}</span>
													</div>
												))}
											</div>
										)}

										{question.type === 'matching' && (
											<div className={styles.matchingPreview}>
												<div className={styles.previewColumns}>
													<div className={styles.previewColumn}>
														<strong>{question.leftColumn.title}</strong>
														{question.leftColumn.items.map(item => (
															<div
																key={item.value}
																className={styles.previewItem}
															>
																{item.label}
															</div>
														))}
													</div>
													<div className={styles.previewColumn}>
														<strong>{question.rightColumn.title}</strong>
														{question.rightColumn.items.map(item => (
															<div
																key={item.value}
																className={styles.previewItem}
															>
																{item.label}
															</div>
														))}
													</div>
												</div>
											</div>
										)}

										<div className={styles.answerComparison}>
											{question.type === 'multiple-select' &&
												renderMultipleSelectAnswerComparison(
													question,
													userAnswer,
													isCorrect
												)}

											{question.type === 'matching' &&
												renderMatchingAnswerComparison(
													question,
													userAnswer,
													isCorrect
												)}
										</div>
									</div>
								)
							})}
						</div>
					</div>
				)}
			</div>
		)
	}

	const currentQuestionData = getCurrentQuestion()
	const currentAnswer = getQuestionAnswer(currentQuestionData)
	const totalQuestions = getTotalQuestions()
	const currentNumber = getQuestionNumber(testState.currentQuestion)

	return (
		<div className={styles.testContainer} ref={testContainerRef}>
			<div className={styles.testHeader}>
				<h1 className={styles.testTitle}>
					{testState.mode === 'mistakes'
						? 'Работа над ошибками'
						: 'Тест по биологии 9'}
					{testState.mode === 'mistakes' && (
						<span className={styles.mistakesBadge}>
							{testState.mistakeQuestions.length} вопросов
						</span>
					)}
				</h1>
				<div className={styles.testStats}>
					<div className={styles.progressInfo}>
						Вопрос {currentNumber} из {totalQuestions}
					</div>
					<div className={styles.timer}>
						Время: {formatTime(testState.timeSpent)}
					</div>
				</div>
			</div>

			<div className={styles.progressBar}>
				<div
					className={styles.progressFill}
					style={{
						width: `${
							((testState.currentQuestion + 1) / totalQuestions) * 100
						}%`,
					}}
				></div>
			</div>

			<Question
				question={{
					...currentQuestionData,
					number: currentNumber,
				}}
				answer={currentAnswer}
				onAnswerChange={handleAnswer}
			/>

			<div className={styles.navigation}>
				<div className={styles.navButtons}>
					<button
						onClick={prevQuestion}
						disabled={testState.currentQuestion === 0}
						className={`${styles.navButton} ${styles.prevButton}`}
					>
						← Назад
					</button>

					<button
						onClick={nextQuestion}
						className={`${styles.navButton} ${styles.nextButton}`}
					>
						{testState.currentQuestion === totalQuestions - 1
							? 'Завершить'
							: 'Далее →'}
					</button>
				</div>

				<div className={styles.questionsNavigation}>{renderQuestionGrid()}</div>
			</div>

			{testState.mode === 'mistakes' && (
				<div className={styles.mistakesMode}>
					<strong>Режим работы над ошибками:</strong>
					<br />
					Вы повторяете вопросы, в которых допустили ошибки в основном тесте
				</div>
			)}
		</div>
	)
}

export default TestComponent
