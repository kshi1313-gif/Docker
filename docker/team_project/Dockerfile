FROM httpd:2.4

RUN apt-get update \
    && apt-get install -y gettext-base \
    && rm -rf /var/lib/apt/lists/*

ENV server_name=localhost
ENV DOCUMENT_ROOT=/usr/local/apache2/htdocs
ENV DIRECTORY_INDEX=index.html
ENV ALLOW_OVERRIDE=All
ENV DIRECTORY_OPTIONS="-Indexes +FollowSymLinks"

COPY ./html/ /usr/local/apache2/htdocs/
COPY ./templates/ /usr/local/apache2/templates/
COPY ./entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80

ENTRYPOINT ["entrypoint.sh"]
CMD ["httpd-foreground"]
