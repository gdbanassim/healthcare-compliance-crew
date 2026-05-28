import re
from dataclasses import dataclass, field


@dataclass
class PHIResult:
    has_phi: bool
    detected_types: list[str]
    sanitized_text: str


_PATTERNS: dict[str, str] = {
    "SSN":        r"\b\d{3}-\d{2}-\d{4}\b",
    "MRN":        r"\bMRN[\s:#]*\d+\b",
    "NPI":        r"\bNPI[\s:#]*\d{10}\b",
    "DOB":        r"\b(?:0[1-9]|1[0-2])/(?:0[1-9]|[12]\d|3[01])/(?:19|20)\d{2}\b",
    "Phone":      r"\b(?:\+1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b",
    "Email":      r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b",
    "Medicare_ID":r"\b[1-9][A-Z]{2}\d[A-Z]\d{2}[A-Z]{2}\d\b",
}

_REPLACEMENTS: dict[str, str] = {
    "SSN":        "[SSN-REDACTED]",
    "MRN":        "[MRN-REDACTED]",
    "NPI":        "[NPI-REDACTED]",
    "DOB":        "[DOB-REDACTED]",
    "Phone":      "[PHONE-REDACTED]",
    "Email":      "[EMAIL-REDACTED]",
    "Medicare_ID":"[MEDICARE-REDACTED]",
}


def detect_phi(text: str) -> PHIResult:
    detected: list[str] = []
    sanitized = text

    for phi_type, pattern in _PATTERNS.items():
        if re.search(pattern, sanitized, re.IGNORECASE):
            detected.append(phi_type)
            sanitized = re.sub(
                pattern,
                _REPLACEMENTS[phi_type],
                sanitized,
                flags=re.IGNORECASE,
            )

    return PHIResult(
        has_phi=bool(detected),
        detected_types=detected,
        sanitized_text=sanitized,
    )