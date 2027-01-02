"""Simple first-pass rules. The scheme authority makes the final decision.

Each rule returns (score, reasons) or None. The score shows how closely the
form answers fit; it is not a probability of approval.
"""
import json
from pathlib import Path

from app.features.schemes.schemas import EligibilityProfile as P

SCHEMES = json.loads((Path(__file__).parents[3] / "data" / "schemes.json").read_text(encoding="utf-8"))
BUSINESS = {"self-employed", "business", "artisan"}


def pmmvy(p: P):
    group = p.annual_income < 800000 or p.category in ("sc", "st") or p.has_disability
    if p.gender == "female" and p.is_pregnant_or_lactating and p.age >= 19 and group:
        return 90, ["You are pregnant or breastfeeding", "Your details fit an eligible group",
                    "Applies to a first child, or a second child who is a girl"]


def ssy(p: P):
    if p.age >= 18 and p.marital_status != "single":
        return 55, ["Only if you have a daughter below 10"]


def standup(p: P):
    if p.age >= 18 and (p.gender == "female" or p.category in ("sc", "st")) and p.occupation in BUSINESS:
        return 60, ["Women and SC/ST entrepreneurs can apply", "Only for a new (first-time) enterprise"]


def mudra(p: P):
    if p.age >= 18 and p.occupation in BUSINESS:
        return 80, ["You run or work for yourself in a small business"]


def pmuy(p: P):
    if p.gender == "female" and p.age >= 18 and (p.annual_income <= 200000 or p.category in ("sc", "st")):
        return 70, ["Adult woman", "Your income or category may qualify", "Only if your home has no LPG connection"]


def nsp(p: P):
    if p.is_student:
        return 75, ["You are a student; each scholarship has its own conditions"]


def pmay_g(p: P):
    if p.is_rural and p.annual_income <= 300000:
        return 55, ["You live in a rural area", "Only if you lack a pucca house and are on the survey list"]


def widow_pension(p: P):
    if p.gender == "female" and p.marital_status == "widowed" and 40 <= p.age <= 79 and p.annual_income <= 200000:
        return 75, ["You are a widow aged 40 to 79", "Needs a below-poverty-line household"]


def legal_aid(p: P):
    if p.gender == "female" or p.category in ("sc", "st") or p.has_disability:
        return 95, ["You qualify for free legal aid whatever your income"]


def one_stop_centre(p: P):
    if p.gender == "female":
        return 50, ["Open to any woman facing violence"]


RULES = {"pmmvy": pmmvy, "ssy": ssy, "standup-india": standup, "mudra": mudra, "pmuy": pmuy, "nsp": nsp,
         "pmay-g": pmay_g, "widow-pension": widow_pension, "legal-aid": legal_aid,
         "one-stop-centre": one_stop_centre}


def match(profile: P) -> list[dict]:
    found = []
    for scheme in SCHEMES:
        result = RULES[scheme["id"]](profile)
        if result:
            score, reasons = result
            found.append({**scheme, "match_score": score, "match_reasons": reasons})
    return sorted(found, key=lambda s: -s["match_score"])
