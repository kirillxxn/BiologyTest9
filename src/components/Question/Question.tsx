/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react'
import styles from './Question.module.css'
import type { Question as QuestionType } from '../../types/test'

type QuestionProps = {
	question: QuestionType & { number: number }
	answer: [number, number, number] | [number, number] | number[]
	onAnswerChange: (
		answer: [number, number, number] | [number, number] | number[]
	) => void
}

const Question: React.FC<QuestionProps> = ({
	question,
	answer,
	onAnswerChange,
}) => {
	if (question.type === 'multiple-select') {
		const handleOptionToggle = (optionIndex: number) => {
			const currentAnswer = (answer as number[]) || []
			const newAnswer = [...currentAnswer]

			if (newAnswer.includes(optionIndex + 1)) {
				const index = newAnswer.indexOf(optionIndex + 1)
				newAnswer.splice(index, 1)
			} else {
				newAnswer.push(optionIndex + 1)
				newAnswer.sort((a, b) => a - b)
			}

			onAnswerChange(newAnswer)
		}

		return (
			<div className={styles.question}>
				<h3 className={styles.questionNumber}>Вопрос {question.number}</h3>
				<div className={styles.questionText}>{question.text}</div>

				{question.imageUrl && (
					<div className={styles.imageContainer}>
						<img
							src={question.imageUrl}
							alt='Иллюстрация к вопросу'
							onError={e => {
								const target = e.target as HTMLImageElement
								target.style.display = 'none'
								const parent = target.parentElement
								if (parent) {
									parent.style.display = 'none'
								}
							}}
							loading='lazy'
						/>
					</div>
				)}

				<div className={styles.multipleSelectSection}>
					<div className={styles.optionsList}>
						{question.options.map((option, index) => {
							const optionNumber = index + 1
							const isSelected = (answer as number[])?.includes(optionNumber)

							return (
								<div
									key={index}
									className={`${styles.optionItem} ${
										isSelected ? styles.selected : ''
									}`}
									onClick={() => handleOptionToggle(index)}
								>
									<div className={styles.optionCheckbox}>
										{isSelected ? '✓' : ''}
									</div>
									<div className={styles.optionContent}>
										<span className={styles.optionNumber}>{optionNumber})</span>
										<span className={styles.optionText}>{option}</span>
									</div>
								</div>
							)
						})}
					</div>

					<div className={styles.selectedOptions}>
						<strong>Выбранные варианты:</strong>
						<div className={styles.selectedList}>
							{(answer as number[])?.length > 0 ? (
								(answer as number[]).map(num => (
									<span key={num} className={styles.selectedBadge}>
										{num}
									</span>
								))
							) : (
								<span className={styles.noSelection}>
									Нет выбранных вариантов
								</span>
							)}
						</div>
					</div>
				</div>
			</div>
		)
	}

	const isTwoAnswer =
		question.type === 'matching' && question.correctAnswer.length === 2

	const handleAnswerChange = (index: number, value: number) => {
		if (isTwoAnswer) {
			const newAnswer = [...(answer as [number, number])]
			newAnswer[index] = value
			onAnswerChange(newAnswer)
		} else {
			const newAnswer = [...(answer as [number, number, number])]
			newAnswer[index] = value
			onAnswerChange(newAnswer)
		}
	}

	const answerLabels = isTwoAnswer ? ['А', 'Б'] : ['А', 'Б', 'В']

	return (
		<div className={styles.question}>
			<h3 className={styles.questionNumber}>Вопрос {question.number}</h3>
			<div className={styles.questionText}>{question.text}</div>

			{question.imageUrl && (
				<div className={styles.imageContainer}>
					<img
						src={question.imageUrl}
						alt='Иллюстрация к вопросу'
						onError={e => {
							const target = e.target as HTMLImageElement
							target.style.display = 'none'
							const parent = target.parentElement
							if (parent) {
								parent.style.display = 'none'
							}
						}}
						loading='lazy'
					/>
				</div>
			)}

			<div className={styles.matchingSection}>
				<div className={styles.columnsContainer}>
					<div className={styles.column}>
						<h4 className={styles.columnTitle}>{question.leftColumn.title}</h4>
						<div className={styles.columnItems}>
							{question.leftColumn.items.map(item => (
								<div key={item.value} className={styles.columnItem}>
									<span className={styles.itemLabel}>{item.label}</span>
								</div>
							))}
						</div>
					</div>

					<div className={styles.column}>
						<h4 className={styles.columnTitle}>{question.rightColumn.title}</h4>
						<div className={styles.columnItems}>
							{question.rightColumn.items.map(item => (
								<div key={item.value} className={styles.columnItem}>
									<span className={styles.itemLabel}>{item.label}</span>
								</div>
							))}
						</div>
					</div>
				</div>

				<div className={styles.answerInputs}>
					{answerLabels.map((label, index) => (
						<div key={label} className={styles.answerRow}>
							<span className={styles.answerLabel}>{label}:</span>
							<select
								value={(answer as any)[index] || 0}
								onChange={e =>
									handleAnswerChange(index, Number(e.target.value))
								}
								className={styles.answerSelect}
							>
								<option value={0}>Выберите ответ</option>
								{question.rightColumn.items.map(item => (
									<option key={item.value} value={item.value}>
										{item.value}
									</option>
								))}
							</select>
						</div>
					))}
				</div>

				<div className={styles.answerPreview}>
					<strong>Ваш ответ:</strong>
					<div
						className={styles.answerTable}
						data-columns={isTwoAnswer ? 2 : 3}
					>
						<div className={styles.tableHeader}>
							{answerLabels.map(label => (
								<div key={label} className={styles.tableCell}>
									{label}
								</div>
							))}
						</div>
						<div className={styles.tableRow}>
							{(answer as any).map((value: number, index: number) => (
								<div key={index} className={styles.tableCell}>
									{value || '—'}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

export default Question
