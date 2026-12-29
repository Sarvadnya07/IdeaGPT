"""
Regression tests for DEF-06 domain-aware deterministic evaluation copy.
"""

from types import SimpleNamespace

from app.evaluation.engine import DeterministicEvaluationEngine


def test_cybersecurity_idea_gets_domain_relevant_recommendations():
    idea = SimpleNamespace(
        id="idea-cyber-1",
        title="ZeroPhish",
        problem_statement="Phishing emails and malicious URLs steal credentials.",
        solution_description="AI-powered phishing detection, URL analysis, and threat forensics.",
        target_users="SOC teams, IT administrators, SMBs, and enterprises",
        business_model="Hybrid Freemium SaaS",
        industry="Cybersecurity",
        stage="MVP",
        notes='{"existing_tech_stack": "FastAPI, Next.js, PostgreSQL, Redis", "key_competitors": "VirusTotal, Safe Browsing", "technical_risks": "False positives and SSRF"}',
    )

    result = DeterministicEvaluationEngine.evaluate(idea)
    joined = " ".join(
        result["strengths"] + result["weaknesses"] + result["recommendations"] + [result["summary"]]
    )
    assert "Pyodide" not in joined
    assert "framework documentation" not in joined
    assert ".." not in joined
    assert "false-positive" in joined.lower() or "ssrf" in joined.lower()
    assert "detection accuracy" in result["summary"].lower()
