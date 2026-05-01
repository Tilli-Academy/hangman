"""
Database seeding script.
Migrates words from words.txt and expands with additional words.
"""
import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select

from app.config import settings
from app.models import Word, User, UserStats
from app.core.security import get_password_hash


# Expanded word list organized by difficulty
WORDS_BY_DIFFICULTY = {
    "easy": [
        # 3-4 letters - from original words.txt + additions
        "cat", "dog", "sun", "moon", "tree", "bird", "fish", "star",
        "book", "door", "rain", "snow", "wind", "fire", "home", "love",
        "time", "hand", "foot", "eye", "face", "hair", "head", "nose",
        "lion", "bear", "wolf", "frog", "duck", "swan", "crow", "hawk",
    ],
    "medium": [
        # 5-6 letters - from original words.txt (apple, banana, tiger, python, orange, grape) + additions
        "apple", "banana", "tiger", "python", "orange", "grape",
        "window", "garden", "summer", "winter", "flower", "bridge",
        "castle", "island", "jungle", "desert", "forest", "mountain",
        "planet", "rocket", "clouds", "spring", "autumn", "valley",
        "rabbit", "turtle", "monkey", "parrot", "penguin", "dolphin",
        "guitar", "piano", "violin", "drums", "trumpet", "flute",
    ],
    "hard": [
        # 7+ letters
        "elephant", "butterfly", "kangaroo", "crocodile", "rhinoceros",
        "xylophone", "saxophone", "hamburger", "chocolate", "strawberry",
        "pineapple", "watermelon", "blueberry", "raspberry", "blackberry",
        "basketball", "football", "volleyball", "baseball", "skateboard",
        "computer", "keyboard", "telephone", "television", "microwave",
        "universe", "dinosaur", "treasure", "adventure", "champion",
        "knowledge", "symphony", "harmony", "mystery", "wonderful",
    ],
}

# Categorized words
WORDS_BY_CATEGORY = {
    "animals": [
        "cat", "dog", "lion", "tiger", "bear", "wolf", "elephant", "monkey",
        "rabbit", "turtle", "bird", "fish", "frog", "duck", "swan", "crow",
        "hawk", "parrot", "penguin", "dolphin", "kangaroo", "crocodile",
        "rhinoceros", "butterfly",
    ],
    "fruits": [
        "apple", "banana", "orange", "grape", "strawberry", "pineapple",
        "watermelon", "blueberry", "raspberry", "blackberry",
    ],
    "nature": [
        "sun", "moon", "star", "tree", "flower", "mountain", "valley",
        "forest", "jungle", "desert", "island", "clouds", "rain", "snow",
        "wind", "fire",
    ],
    "music": [
        "guitar", "piano", "violin", "drums", "trumpet", "flute",
        "xylophone", "saxophone", "symphony", "harmony",
    ],
    "sports": [
        "basketball", "football", "volleyball", "baseball", "skateboard",
    ],
    "food": [
        "hamburger", "chocolate",
    ],
    "technology": [
        "computer", "keyboard", "telephone", "television", "microwave",
        "rocket", "python",
    ],
    "general": [
        "book", "door", "home", "love", "time", "hand", "foot", "eye",
        "face", "hair", "head", "nose", "window", "garden", "summer",
        "winter", "spring", "autumn", "bridge", "castle", "planet",
        "universe", "dinosaur", "treasure", "adventure", "champion",
        "knowledge", "mystery", "wonderful",
    ],
}


def categorize_word(word: str) -> str:
    """Determine category for a word."""
    for category, words in WORDS_BY_CATEGORY.items():
        if word in words:
            return category
    return "general"


def determine_difficulty(word: str) -> str:
    """Determine difficulty based on word length."""
    length = len(word)
    if length <= 4:
        return "easy"
    elif length <= 6:
        return "medium"
    else:
        return "hard"


async def seed_words(session: AsyncSession):
    """Seed words into database."""
    print("Seeding words...")

    # Collect all unique words
    all_words = set()
    for difficulty, words in WORDS_BY_DIFFICULTY.items():
        all_words.update(words)

    print(f"Total unique words to seed: {len(all_words)}")

    # Check existing words
    result = await session.execute(select(Word))
    existing_words = {word.word for word in result.scalars().all()}

    # Add new words
    words_added = 0
    for word in all_words:
        if word.lower() not in existing_words:
            difficulty = determine_difficulty(word)
            category = categorize_word(word)

            new_word = Word(
                word=word.lower(),
                difficulty=difficulty,
                category=category,
            )
            session.add(new_word)
            words_added += 1

    await session.commit()
    print(f"Added {words_added} new words")

    # Print statistics
    result = await session.execute(select(Word))
    all_db_words = list(result.scalars().all())

    print("\nWord Statistics:")
    print(f"Total words in database: {len(all_db_words)}")

    # By difficulty
    for difficulty in ["easy", "medium", "hard"]:
        count = sum(1 for w in all_db_words if w.difficulty == difficulty)
        print(f"  {difficulty.capitalize()}: {count}")

    # By category
    print("\nBy Category:")
    categories = set(w.category for w in all_db_words)
    for category in sorted(categories):
        count = sum(1 for w in all_db_words if w.category == category)
        print(f"  {category.capitalize()}: {count}")


async def seed_test_users(session: AsyncSession):
    """Create test users."""
    print("\nSeeding test users...")

    test_users = [
        {
            "username": "testuser",
            "email": "test@hangman.com",
            "password": "Test1234",
            "display_name": "Test User",
        },
        {
            "username": "player1",
            "email": "player1@hangman.com",
            "password": "Player1234",
            "display_name": "Player One",
        },
        {
            "username": "demo",
            "email": "demo@hangman.com",
            "password": "Demo1234",
            "display_name": "Demo User",
        },
    ]

    users_added = 0
    for user_data in test_users:
        # Check if user exists
        result = await session.execute(
            select(User).where(User.username == user_data["username"])
        )
        existing_user = result.scalar_one_or_none()

        if not existing_user:
            user = User(
                username=user_data["username"],
                email=user_data["email"],
                password_hash=get_password_hash(user_data["password"]),
                display_name=user_data["display_name"],
                is_active=True,
            )
            session.add(user)
            await session.flush()

            # Create user stats
            stats = UserStats(user_id=user.id)
            session.add(stats)

            users_added += 1
            print(f"  Added user: {user.username} (password: {user_data['password']})")

    await session.commit()
    print(f"Added {users_added} test users")


async def main():
    """Main seeding function."""
    print("Starting database seeding...")
    print(f"Database URL: {settings.DATABASE_URL}\n")

    # Create engine and session
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )

    async with async_session() as session:
        try:
            # Seed words
            await seed_words(session)

            # Seed test users
            await seed_test_users(session)

            print("\n✅ Database seeding completed successfully!")

        except Exception as e:
            print(f"\n❌ Error during seeding: {e}")
            await session.rollback()
            raise

        finally:
            await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
