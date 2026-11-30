from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator


class FoodItemBase(BaseModel):
    name: str = Field(min_length=1, max_length=100, description="Nome do alimento")
    category: str = Field(min_length=1, max_length=50)
    location: str = Field(min_length=1, max_length=50)
    quantity: float = Field(gt=0, description="Quantidade (maior que zero)")
    unit: str = Field(min_length=1, max_length=10)
    expiryDate: str = Field(description="Data de validade no formato AAAA-MM-DD")
    emoji: str = Field(default="📦", max_length=16)

    @field_validator("name", "category", "location", "unit")
    @classmethod
    def strip_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("não pode ser vazio")
        return value

    @field_validator("expiryDate")
    @classmethod
    def validate_date(cls, value: str) -> str:
        try:
            return date.fromisoformat(value).isoformat()
        except ValueError as exc:
            raise ValueError("data inválida, use o formato AAAA-MM-DD") from exc


class FoodItemCreate(FoodItemBase):
    """Dados enviados pelo app para criar/editar um alimento."""


class FoodItem(FoodItemBase):
    """Alimento como é devolvido pela API."""

    id: int

    model_config = ConfigDict(from_attributes=True)
