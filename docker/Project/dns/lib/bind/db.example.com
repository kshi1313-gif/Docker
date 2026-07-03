$TTL 86400
@   IN  SOA ns1.example.com. admin.example.com. (
        2026062601
        3600
        1800
        604800
        86400 )

    IN  NS  ns1.example.com.

ns1 IN  A   192.168.10.10
www IN  A   192.168.10.20
