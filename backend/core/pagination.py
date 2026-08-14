from rest_framework.pagination import PageNumberPagination


class PageNumberWithSizePagination(PageNumberPagination):
    """PageNumberPagination that honours ``?page_size=N`` in the query.

    The Next.js admin requests ``?page_size=500`` to load the full registry
    (translations/media). The stock DRF paginator ignores that param and only
    serves ``PAGE_SIZE`` rows — so the admin thought only ``about`` existed
    (the first 20 rows, sorted by key).
    """

    page_size_query_param = "page_size"
    max_page_size = 1000
