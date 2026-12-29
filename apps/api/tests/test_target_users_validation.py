"""
Regression tests for target_users 500-character validation across Idea and AI schemas.
"""

import pytest
from pydantic import ValidationError

from app.api.routes.ai.ops import PRDRequest, RoadmapRequest
from app.schemas.idea_schema import IdeaCreate, IdeaUpdate, TARGET_USERS_MAX_LENGTH

ZEROPHISH_TARGET_USERS = (
    "Individuals, students, cybersecurity researchers, developers, SMBs, "
    "IT administrators, SOC teams, incident responders, educational institutions, "
    "financial organizations, and enterprises seeking AI-powered phishing detection, "
    "malicious URL and email analysis, threat intelligence, digital forensics, "
    "and scalable security solutions."
)


def test_zerophish_target_users_fits_within_limit():
    assert len(ZEROPHISH_TARGET_USERS) <= TARGET_USERS_MAX_LENGTH
    idea = IdeaCreate(
        title="ZeroPhish",
        problem_statement="Phishing attacks evade legacy filters and compromise users.",
        solution_description="AI-powered URL, email, and threat intelligence detection.",
        target_users=ZEROPHISH_TARGET_USERS,
    )
    assert idea.target_users == ZEROPHISH_TARGET_USERS


def test_target_users_exact_500_char_boundary_allowed():
    exact = "a" * TARGET_USERS_MAX_LENGTH
    idea = IdeaCreate(
        title="Boundary",
        problem_statement="Problem statement long enough for validation.",
        solution_description="Solution description long enough for validation.",
        target_users=exact,
    )
    assert idea.target_users == exact
    update = IdeaUpdate(target_users=exact)
    assert update.target_users == exact


def test_target_users_over_500_chars_rejected_with_clear_message():
    too_long = "a" * (TARGET_USERS_MAX_LENGTH + 1)
    with pytest.raises(ValidationError, match="at most 500 characters"):
        IdeaCreate(
            title="Too Long",
            problem_statement="Problem statement long enough for validation.",
            solution_description="Solution description long enough for validation.",
            target_users=too_long,
        )

    with pytest.raises(ValidationError, match="at most 500 characters"):
        IdeaUpdate(target_users=too_long)

    with pytest.raises(ValidationError):
        PRDRequest(target_users=too_long)

    with pytest.raises(ValidationError):
        RoadmapRequest(target_users=too_long)


def test_target_users_none_and_empty_allowed():
    idea_none = IdeaCreate(
        title="No Target",
        problem_statement="Problem statement long enough for validation.",
        solution_description="Solution description long enough for validation.",
        target_users=None,
    )
    assert idea_none.target_users is None

    idea_empty = IdeaCreate(
        title="Empty Target",
        problem_statement="Problem statement long enough for validation.",
        solution_description="Solution description long enough for validation.",
        target_users="",
    )
    assert idea_empty.target_users == ""
