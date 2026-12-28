---
title: Elasticsearch의 색인과 검색 기초
date: 2026-12-28
summary: Mapping, Analyzer, 역색인, 검색 쿼리와 샤드를 통해 Elasticsearch의 기본 흐름을 살펴봅니다.
tags: [elk, elasticsearch, mapping, search]
series: elk
part: concepts
order: 2
draft: false
---

앞선 글에서는 Beats, Logstash, Elasticsearch, Kibana가 로그 처리 흐름에서 맡는 역할을 살펴봤습니다. 이번 글에서는 Elasticsearch 안에서 문서가 어떻게 색인되고 검색되는지, 그리고 샤드와 복제본이 어떤 역할을 하는지 알아봅니다.

## 문서와 인덱스

Elasticsearch에 저장하는 데이터 한 건을 **문서(Document)**라고 합니다. 여러 문서를 묶어 관리하는 논리적 단위는 **인덱스(Index)**입니다.

Elasticsearch는 검색을 빠르게 하기 위해 문서의 내용을 검색하기 좋은 구조로 색인합니다. 대표적인 구조가 **역색인(Inverted Index)**입니다. 역색인은 문서에서 단어를 찾는 대신, 단어에서 그 단어가 포함된 문서를 찾도록 만든 자료구조입니다.

예를 들어 다음 문서가 있다고 해보겠습니다.

| 문서 | 내용 |
| --- | --- |
| 1 | `payment failed` |
| 2 | `payment succeeded` |
| 3 | `login failed` |

역색인은 대략 다음과 같이 단어와 문서의 관계를 저장합니다.

| 단어 | 포함된 문서 |
| --- | --- |
| `payment` | 1, 2 |
| `failed` | 1, 3 |
| `succeeded` | 2 |
| `login` | 3 |

따라서 `failed`를 검색하면 모든 문서의 내용을 처음부터 비교하는 대신, 역색인에서 해당 단어가 있는 문서를 찾을 수 있습니다. 검색용 구조를 미리 만드는 만큼 색인 처리와 저장 공간이 더 필요합니다.

여기서 Elasticsearch의 논리적 **인덱스**와 검색을 위한 **역색인**은 서로 다른 개념입니다. 하나의 Elasticsearch 인덱스 안에서 문서 필드가 검색용으로 색인됩니다.

## Mapping과 필드 타입

**Mapping**은 문서의 각 필드가 어떤 데이터인지, 어떤 방식으로 색인할지 정의합니다. 예를 들어 로그 문서의 필드를 다음처럼 정할 수 있습니다.

```json
{
  "properties": {
    "@timestamp": { "type": "date" },
    "message": { "type": "text" },
    "service.name": { "type": "keyword" },
    "http.response.status_code": { "type": "integer" }
  }
}
```

`text`와 `keyword`는 문자열을 서로 다른 방식으로 검색할 때 사용합니다.

- **`text`**: Analyzer가 문자열을 토큰으로 나누어 본문 검색에 사용합니다. 예를 들어 `Payment failed`를 `payment`, `failed` 같은 토큰으로 색인할 수 있습니다.
- **`keyword`**: 기본적으로 문자열 전체를 하나의 값으로 색인합니다. `service.name`이나 `log.level`처럼 정확한 값으로 필터링하거나 그룹화할 때 적합합니다.

두 타입 모두 검색을 위한 색인을 가질 수 있습니다. 차이는 검색어를 여러 토큰으로 나누는지, 전체 값을 하나의 단위로 다루는지에 있습니다. 필드별로 Analyzer를 설정할 수도 있으며, 한국어 특성에 맞춘 설정도 가능합니다.

## Analyzer와 역색인

**Analyzer**는 문자열을 검색에 사용할 토큰으로 바꾸는 분석기입니다. `text` 필드를 색인할 때 Analyzer가 원문을 처리하고, Elasticsearch는 만들어진 토큰을 역색인에 저장합니다.

예를 들어 `Payment failed!`는 Analyzer 설정에 따라 `payment`, `failed` 같은 토큰이 될 수 있습니다. 검색할 때도 `match` 쿼리는 검색어를 분석한 뒤 색인된 토큰을 찾습니다. 이렇게 색인 시 만들어진 토큰과 검색어에서 만들어진 토큰을 연결해 본문 검색을 수행합니다.

Analyzer는 검색할 원문을 바꾸는 것이 아니라 검색용 토큰을 만드는 역할을 합니다. 일반적인 설정에서는 원본 문서가 `_source`에 그대로 보관됩니다.

## 기본 검색 쿼리

### `match`: 본문 검색

`text` 필드에서 단어를 검색할 때는 보통 `match` 쿼리를 사용합니다.

```json
{
  "query": {
    "match": {
      "message": "payment failed"
    }
  }
}
```

`match`는 검색어도 Analyzer로 처리해 역색인에서 토큰을 찾습니다.

### `term`: 정확한 값 검색

`keyword` 필드에서 값 전체가 정확히 일치하는 문서를 찾을 때는 `term` 쿼리를 사용할 수 있습니다.

```json
{
  "query": {
    "term": {
      "service.name": "payment"
    }
  }
}
```

`term` 쿼리는 검색어를 본문 검색용 Analyzer로 나누지 않습니다. 따라서 문장이나 본문을 찾는 용도보다는 `keyword`처럼 정확한 값으로 색인한 필드에 적합합니다.

### `bool.filter`: 여러 조건 적용

`bool.filter`에 조건을 여러 개 넣으면 모든 조건을 만족하는 문서를 찾습니다. 필터 조건은 문서의 관련도 점수를 계산하지 않고, 조건에 맞는 문서를 고르는 데 사용합니다.

```json
{
  "query": {
    "bool": {
      "filter": [
        { "term": { "service.name": "payment" } },
        { "term": { "log.level": "ERROR" } }
      ]
    }
  }
}
```

이 쿼리는 `service.name`이 `payment`이고 `log.level`이 `ERROR`인 로그를 찾습니다.

## 샤드, 복제본, 클러스터

문서가 많아지면 Elasticsearch 인덱스의 데이터를 **샤드(Shard)**로 나눌 수 있습니다. 샤드는 인덱스 데이터의 일부를 보관하는 검색 단위입니다. 여러 노드에 샤드를 배치하면 저장 공간과 검색 작업을 분산할 수 있습니다.

각 기본 샤드(Primary Shard)의 복사본을 **복제본(Replica)**이라고 합니다. 복제본은 기본 샤드와 다른 노드에 배치해 노드 장애에 대비할 수 있습니다. 기본 샤드가 있는 노드가 실패하면 복제본이 기본 샤드로 승격되어 검색과 쓰기를 이어갈 수 있습니다. 복제본은 검색 요청을 나누는 데도 도움이 되지만, 백업을 대신하지는 않습니다.

**노드(Node)**는 Elasticsearch가 실행되는 서버 또는 인스턴스이고, 여러 노드가 협력하는 묶음이 **클러스터(Cluster)**입니다. 클러스터의 선출된 Master 노드는 클러스터 상태와 샤드 배치를 조율합니다. 여기서 Master는 클러스터를 조율하는 노드 역할이고, Primary는 개별 샤드 복사본의 역할이므로 서로 다른 개념입니다.

## 전체 흐름 정리

Elasticsearch의 기본 흐름을 다음처럼 정리할 수 있습니다.

1. Mapping으로 필드의 타입과 검색 방식을 정합니다.
2. `text` 필드는 Analyzer가 만든 토큰을 역색인에 저장합니다.
3. `match`, `term`, `bool.filter` 등의 쿼리로 조건에 맞는 문서를 찾습니다.
4. 샤드는 데이터를 나누고, 복제본은 장애 대응과 검색 분산을 돕습니다.

즉, Elasticsearch는 문서를 저장하는 데 그치지 않고, 필드에 맞는 검색 구조를 만들고 이를 여러 샤드와 노드에 분산해 검색을 처리합니다.
