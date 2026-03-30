#!/usr/bin/env python3
"""
Script to analyze and curate the best 5 MCQs for landing page demo.
Uses local analysis without external API.
"""

import json
import os
import re
from dataclasses import dataclass
from typing import Optional

@dataclass
class QuestionScore:
    id: str
    source_id: str
    score: float
    latex_quality: float
    explanation_quality: float
    engagement: float
    issues: list[str]

def load_questions(filepath: str) -> dict:
    """Load questions from JSON file."""
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def check_latex_quality(text: str) -> tuple[float, list[str]]:
    """Check LaTeX quality in text. Returns (score, issues)."""
    if not text:
        return 5.0, ["Empty text"]
    
    issues = []
    score = 10.0
    
    # Check for unclosed math delimiters
    dollar_count = text.count('$')
    if dollar_count % 2 != 0:
        issues.append("Unclosed $ delimiter")
        score -= 2
    
    # Check for broken LaTeX patterns
    broken_patterns = [
        r'\\[a-zA-Z]+\s*$',  # Command at end without braces
        r'\\frac\{[^}]*$',   # Unclosed frac
        r'\\sqrt\{[^}]*$',   # Unclosed sqrt
        r'\\text\{[^}]*$',   # Unclosed text
    ]
    
    for pattern in broken_patterns:
        if re.search(pattern, text):
            issues.append(f"Potentially broken LaTeX pattern")
            score -= 1
    
    # Check for good LaTeX usage
    good_patterns = [
        r'\$[^$]+\$',  # Inline math
        r'\\frac\{[^}]*\}\{[^}]*\}',  # Complete frac
        r'\\sqrt\{[^}]*\}',  # Complete sqrt
    ]
    
    good_count = 0
    for pattern in good_patterns:
        matches = re.findall(pattern, text)
        good_count += len(matches)
    
    if good_count > 0:
        score += min(2, good_count * 0.5)
    
    return max(1.0, min(10.0, score)), issues

def check_explanation_quality(explanation: Optional[str]) -> tuple[float, list[str]]:
    """Check explanation quality. Returns (score, issues)."""
    if not explanation:
        return 3.0, ["No explanation"]
    
    issues = []
    score = 10.0
    
    # Check length - too long is bad for landing page
    word_count = len(explanation.split())
    
    if word_count > 300:
        issues.append(f"Too long ({word_count} words)")
        score -= 3
    elif word_count > 200:
        issues.append(f"Long ({word_count} words)")
        score -= 1
    elif word_count < 20:
        issues.append(f"Too short ({word_count} words)")
        score -= 2
    elif 50 <= word_count <= 150:
        score += 1  # Ideal length
    
    # Check LaTeX in explanation
    latex_score, latex_issues = check_latex_quality(explanation)
    issues.extend(latex_issues)
    score = (score + latex_score) / 2
    
    return max(1.0, min(10.0, score)), issues

def check_engagement(question_text: str, options: list) -> tuple[float, list[str]]:
    """Check how engaging the question is. Returns (score, issues)."""
    issues = []
    score = 5.0
    
    # Check for interesting keywords
    interesting_keywords = [
        'why', 'how', 'which', 'what happens', 'compare', 'explain',
        'different', 'relationship', 'concept', 'principle', 'theory',
        'real', 'practical', 'application', 'example'
    ]
    
    text_lower = question_text.lower()
    for keyword in interesting_keywords:
        if keyword in text_lower:
            score += 0.5
    
    # Check for mathematical content (usually more engaging)
    if '$' in question_text:
        score += 1
    
    # Check for numerical options (calculation questions)
    has_numbers = any(re.search(r'\$?\d+', opt.get('text', '')) for opt in options)
    if has_numbers:
        score += 0.5
    
    # Check for conceptual vs rote
    conceptual_indicators = ['because', 'due to', 'since', 'reason', 'explain']
    for indicator in conceptual_indicators:
        if indicator in text_lower:
            score += 0.5
    
    return max(1.0, min(10.0, score)), issues

def analyze_question(question: dict) -> QuestionScore:
    """Analyze a question and return a score."""
    
    # Check LaTeX quality in question text
    latex_score, latex_issues = check_latex_quality(question.get('questionText', ''))
    
    # Check explanation quality (prefer explanation2 as it's shorter)
    expl1_score, expl1_issues = check_explanation_quality(question.get('explanation1'))
    expl2_score, expl2_issues = check_explanation_quality(question.get('explanation2'))
    
    # Use the better explanation
    if expl2_score >= expl1_score:
        explanation_score = expl2_score
        explanation_issues = expl2_issues
    else:
        explanation_score = (expl1_score + expl2_score) / 2
        explanation_issues = expl1_issues + expl2_issues
    
    # Check engagement
    engagement_score, engagement_issues = check_engagement(
        question.get('questionText', ''),
        question.get('options', [])
    )
    
    # Combine issues
    all_issues = latex_issues + explanation_issues + engagement_issues
    
    # Calculate overall score (weighted)
    # Engagement is most important for landing page
    # LaTeX quality is second
    # Explanation quality is third
    overall_score = (
        engagement_score * 0.5 +
        latex_score * 0.3 +
        explanation_score * 0.2
    )
    
    return QuestionScore(
        id=question['id'],
        source_id=question['sourceId'],
        score=round(overall_score, 2),
        latex_quality=round(latex_score, 2),
        explanation_quality=round(explanation_score, 2),
        engagement=round(engagement_score, 2),
        issues=all_issues[:5]  # Limit to 5 issues
    )

def main():
    print("=" * 60)
    print("MCQ Quality Analyzer and Curator (Local Analysis)")
    print("=" * 60)
    
    # Load questions
    input_path = os.path.join(os.path.dirname(__file__), "chapter3_questions.json")
    print(f"\nLoading questions from: {input_path}")
    
    data = load_questions(input_path)
    questions = data['questions']
    print(f"Loaded {len(questions)} questions")
    
    # Analyze all questions
    print("\n" + "=" * 60)
    print("Analyzing Questions...")
    print("=" * 60)
    
    scores: list[QuestionScore] = []
    
    for i, question in enumerate(questions):
        score = analyze_question(question)
        scores.append(score)
        print(f"[{i+1}/{len(questions)}] Score: {score.score:.1f} | LaTeX: {score.latex_quality:.1f} | Expl: {score.explanation_quality:.1f} | Engage: {score.engagement:.1f}")
    
    # Sort by score
    scores.sort(key=lambda s: s.score, reverse=True)
    
    # Print top 10
    print("\n" + "=" * 60)
    print("TOP 10 QUESTIONS BY SCORE")
    print("=" * 60)
    
    for i, s in enumerate(scores[:10]):
        print(f"{i+1}. [{s.score:.1f}] {s.source_id}")
        print(f"   LaTeX: {s.latex_quality:.1f} | Expl: {s.explanation_quality:.1f} | Engage: {s.engagement:.1f}")
        if s.issues:
            print(f"   Issues: {', '.join(s.issues[:3])}")
    
    # Select top 5
    top_5_ids = [s.id for s in scores[:5]]
    
    print("\n" + "=" * 60)
    print("SELECTED TOP 5 FOR LANDING PAGE")
    print("=" * 60)
    
    for i, s in enumerate(scores[:5]):
        print(f"\nFeatured #{i+1}: {s.source_id}")
        print(f"  ID: {s.id}")
        print(f"  Score: {s.score:.1f} (Latex: {s.latex_quality:.1f}, Expl: {s.explanation_quality:.1f}, Engage: {s.engagement:.1f})")
    
    # Save results
    output = {
        "analyzed_at": __import__('time').strftime("%Y-%m-%d %H:%M:%S"),
        "total_questions": len(questions),
        "top_5_ids": top_5_ids,
        "scores": [
            {
                "id": s.id,
                "source_id": s.source_id,
                "score": s.score,
                "latex_quality": s.latex_quality,
                "explanation_quality": s.explanation_quality,
                "engagement": s.engagement,
                "issues": s.issues
            }
            for s in scores
        ]
    }
    
    output_path = os.path.join(os.path.dirname(__file__), "analyzed_questions.json")
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)
    
    print(f"\n\nResults saved to: {output_path}")
    
    # Create featured questions file for easy update
    featured_output = {
        "chapter_id": data['chapter']['id'],
        "featured_questions": [
            {
                "id": scores[i].id,
                "source_id": scores[i].source_id,
                "featured_order": i + 1
            }
            for i in range(5)
        ]
    }
    
    featured_path = os.path.join(os.path.dirname(__file__), "featured_questions.json")
    with open(featured_path, 'w', encoding='utf-8') as f:
        json.dump(featured_output, f, indent=2)
    
    print(f"Featured questions saved to: {featured_path}")
    
    print("\n" + "=" * 60)
    print("ANALYSIS COMPLETE")
    print("=" * 60)
    print(f"\nTop 5 question IDs for featured_order:")
    for i, s in enumerate(scores[:5]):
        print(f"  {i+1}. {s.id}")

if __name__ == "__main__":
    main()