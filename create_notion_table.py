"""Create a private table (database) in Notion.

This script creates a new Notion database with a table layout.
The database is private by default — only the integration and users
with access to the parent page can see it.

Usage:
    1. Copy .env.example to .env and fill in your credentials.
    2. pip install -r requirements.txt
    3. python create_notion_table.py

Requirements:
    - A Notion integration token (https://www.notion.so/my-integrations)
    - A parent page ID that the integration has been invited to
"""

import os
import sys

from dotenv import load_dotenv
from notion_client import Client


def create_private_table(notion: Client, parent_page_id: str) -> dict:
    """Create a private table (database) under the given parent page.

    The table is created with a basic schema:
      - Name (title column)
      - Description (rich_text)
      - Status (select: Not Started / In Progress / Done)
      - Priority (select: Low / Medium / High)
      - Created (created_time)

    Args:
        notion: An authenticated Notion client.
        parent_page_id: The ID of the parent page for the new database.

    Returns:
        The API response dict for the created database.
    """
    response = notion.databases.create(
        parent={"type": "page_id", "page_id": parent_page_id},
        title=[{"type": "text", "text": {"content": "Private Table"}}],
        properties={
            "Name": {"title": {}},
            "Description": {"rich_text": {}},
            "Status": {
                "select": {
                    "options": [
                        {"name": "Not Started", "color": "gray"},
                        {"name": "In Progress", "color": "yellow"},
                        {"name": "Done", "color": "green"},
                    ]
                }
            },
            "Priority": {
                "select": {
                    "options": [
                        {"name": "Low", "color": "blue"},
                        {"name": "Medium", "color": "orange"},
                        {"name": "High", "color": "red"},
                    ]
                }
            },
            "Created": {"created_time": {}},
        },
    )
    return response


def main() -> None:
    load_dotenv()

    api_key = os.getenv("NOTION_API_KEY")
    parent_page_id = os.getenv("NOTION_PARENT_PAGE_ID")

    if not api_key:
        print("Error: NOTION_API_KEY is not set. See .env.example.", file=sys.stderr)
        sys.exit(1)

    if not parent_page_id:
        print(
            "Error: NOTION_PARENT_PAGE_ID is not set. See .env.example.",
            file=sys.stderr,
        )
        sys.exit(1)

    notion = Client(auth=api_key)

    print("Creating private table in Notion...")
    result = create_private_table(notion, parent_page_id)
    print(f"Table created successfully!")
    print(f"Database ID: {result['id']}")
    print(f"URL: {result['url']}")


if __name__ == "__main__":
    main()
