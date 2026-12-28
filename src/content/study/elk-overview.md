---
title: ELK Stack 시작하기
date: 2026-12-28
summary: 로그가 수집되어 검색과 시각화에 이르기까지 ELK Stack과 Beats의 역할을 정리합니다.
tags: [elk, elasticsearch, logstash, kibana, beats, logging]
series: elk
part: concepts
order: 1
draft: false
---

애플리케이션과 서버에서 발생하는 로그는 여러 곳에 흩어져 있습니다. 이를 모아 검색하고 살펴보기 위해 ELK Stack을 사용할 수 있습니다. 먼저 각 구성 요소가 어떤 역할을 맡는지 큰 흐름부터 정리합니다.

## 전체 흐름

ELK는 **Elasticsearch, Logstash, Kibana**의 앞 글자를 딴 이름입니다. 여기에 데이터를 수집해 전달하는 Beats를 함께 사용하는 구성도 있습니다.

```text
로그 파일 → Filebeat → Logstash → Elasticsearch → Kibana
             수집       가공        저장·검색        조회
```

이것은 가능한 구성 중 하나입니다. Logstash가 반드시 필요한 것은 아니며, Filebeat에서 Elasticsearch로 직접 보낼 수도 있습니다.

## Elasticsearch: 저장과 검색

Elasticsearch는 데이터를 저장하고 검색하는 엔진입니다. 로그를 시간, 서비스 이름, 로그 수준 등의 필드로 나누어 색인하면, 예를 들어 특정 시간 동안 결제 서비스에서 발생한 오류를 검색할 수 있습니다.

### 문서와 인덱스

Elasticsearch에 저장하는 데이터의 단위를 **문서(Document)**라고 합니다. 일반적으로 로그 한 건을 문서 하나로 다룹니다.

```json
{
  "@timestamp": "2026-12-28T07:45:00Z",
  "message": "결제 처리 실패",
  "service.name": "payment",
  "log.level": "ERROR",
  "host.name": "server-01"
}
```

`message`에는 로그 내용이, 나머지 필드에는 시간과 서비스 이름처럼 로그를 이해하고 검색하는 데 필요한 정보가 담겨 있습니다. 이런 정보는 자동으로 모두 생기는 것이 아니라 애플리케이션이나 수집 도구 등이 함께 제공해야 합니다.

이 필드들은 문서의 데이터입니다. 한편 Elasticsearch는 `_index`, `_id`처럼 문서를 관리하는 데 쓰는 별도의 메타데이터도 가집니다.

여러 문서를 모아 관리하는 단위는 **인덱스(Index)**입니다. 문서는 비정규화된 형태여도 됩니다. 예를 들어 서비스 이름이 로그마다 반복되더라도 검색에 필요한 정보를 각 문서에 함께 넣을 수 있습니다. 다만 반복된 값을 변경해야 한다면 관련 문서를 각각 갱신해야 할 수 있습니다.

## Logstash: 수집과 가공, 전달

Logstash는 데이터를 받아 가공한 뒤 다른 곳으로 전달하는 중간 처리 도구입니다. 처리 흐름을 크게 세 단계로 나눕니다.

1. **Input**: 로그 등 데이터를 받습니다.
2. **Filter**: 데이터를 분리하거나 변환하고, 필요에 따라 걸러냅니다.
3. **Output**: 처리한 데이터를 Elasticsearch 등으로 보냅니다.

예를 들어 다음 문자열을 받았다고 가정해 봅니다.

```text
2026-12-28 16:45:00 ERROR payment 결제 처리 실패
```

Filter 단계에서 이를 시간, 로그 수준, 서비스 이름, 메시지로 분리할 수 있습니다. 필드를 추가하거나 삭제하고, 시간 문자열을 날짜로 변환하거나, 특정 조건의 로그를 제외할 수도 있습니다. 즉, Filter는 걸러내기뿐 아니라 **데이터 변형**도 담당합니다.

## Kibana: 검색 결과 살펴보기

Kibana는 Elasticsearch의 데이터를 검색하고 시각화하는 도구입니다. 로그를 조회하거나 그래프와 대시보드를 만들어 살펴볼 수 있습니다.

Grafana와 비슷하게 데이터를 시각화하지만, Kibana는 Elasticsearch와 함께 사용하도록 만들어졌습니다. Grafana는 Elasticsearch뿐 아니라 Prometheus 등 여러 데이터 소스를 연결해 보는 데 널리 쓰입니다.

## Beats: 데이터 수집과 전달

Beats는 서버 등에 설치해 데이터를 수집하고 전달하는 경량 도구 모음입니다.

- **Filebeat**: 로그 파일 등을 읽어 Elasticsearch나 Logstash로 전달합니다.
- **Metricbeat**: CPU, 메모리 등 시스템 지표를 수집합니다.

Prometheus Exporter도 지표를 수집한다는 점에서는 비슷합니다. 다만 일반적으로 Exporter가 지표를 노출하면 Prometheus가 주기적으로 가져가는 반면, Beats는 수집한 데이터를 Elasticsearch나 Logstash로 보냅니다.

## 정리

| 구성 요소 | 역할 |
| --- | --- |
| Beats | 로그나 지표를 수집해 전달 |
| Logstash | 데이터를 받아 가공하고 전달 |
| Elasticsearch | 문서를 저장하고 검색 |
| Kibana | Elasticsearch의 데이터를 검색하고 시각화 |
