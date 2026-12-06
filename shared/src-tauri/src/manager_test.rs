// Regression tests of manager.rs that carry an issue marker (the suite check reads `*_test.rs`).
/// A one-file HTTP server on this machine: `body` with a length, or chunked (size unknown).
fn tiny_server(body: &'static [u8], chunked: bool, linger: bool) -> String {
    use std::io::{Read, Write};
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let port = listener.local_addr().unwrap().port();
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let Ok(mut s) = stream else { continue };
            std::thread::spawn(move || {
                let mut buf = [0u8; 4096];
                let n = s.read(&mut buf).unwrap_or(0);
                let head = String::from_utf8_lossy(&buf[..n]).to_string();
                let get = head.starts_with("GET");
                let reply = if chunked {
                    "HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nTransfer-Encoding: chunked\r\nConnection: close\r\n\r\n".to_string()
                } else {
                    let connection = if linger { "keep-alive" } else { "close" };
                    format!("HTTP/1.1 200 OK\r\nContent-Type: application/octet-stream\r\nContent-Length: {}\r\nConnection: {connection}\r\n\r\n", body.len())
                };
                let _ = s.write_all(reply.as_bytes());
                if get {
                    if chunked {
                        let _ = s.write_all(format!("{:x}\r\n", body.len()).as_bytes());
                        let _ = s.write_all(body);
                        let _ = s.write_all(b"\r\n0\r\n\r\n");
                    } else {
                        let _ = s.write_all(body);
                    }
                }
                // A server that is slow to close the connection after the last byte.
                if linger {
                    std::thread::sleep(std::time::Duration::from_secs(6));
                }
            });
        }
    });
    format!("http://127.0.0.1:{port}/SHA256SUMS")
}

// issue: DM-009
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_tiny_download_reaches_100_percent_and_done_at_once() {
    for chunked in [false, true] {
        let dir = temp_dir();
        let (m, log) = manager(&dir, &[]);
        let url = tiny_server(b"0123456789abcdef  file.zip\n", chunked, false);
        let started = Instant::now();
        let r = m.add(&url, "SHA256SUMS", dir.to_str().unwrap(), true, None).await.unwrap();
        wait_until(&m, |l| l.iter().any(|x| x.id == r.id && x.status == Status::Finished)).await;
        assert!(started.elapsed() < Duration::from_secs(3), "chunked={chunked}: {:?}", started.elapsed());
        let done = get(&m, r.id);
        assert_eq!((done.received, done.size), (27, Some(27)), "chunked={chunked}");
        // The row was told 100% with the real size before the first periodic tick.
        let ticks = log.0.lock().unwrap().iter().filter(|l| l.starts_with("tick ")).cloned().collect::<Vec<_>>();
        assert!(ticks.contains(&format!("tick {} 27/Some(27)", r.id)), "chunked={chunked}: {ticks:?}");
        std::fs::remove_dir_all(&dir).unwrap();
    }
}

// issue: DM-009
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_download_is_done_when_its_last_byte_arrives_not_when_the_server_closes() {
    let dir = temp_dir();
    let (m, _log) = manager(&dir, &[]);
    let url = tiny_server(b"0123456789abcdef  file.zip\n", false, true);
    let started = Instant::now();
    let r = m.add(&url, "SHA256SUMS", dir.to_str().unwrap(), true, None).await.unwrap();
    wait_until(&m, |l| l.iter().any(|x| x.id == r.id && x.status == Status::Finished)).await;
    assert!(started.elapsed() < Duration::from_secs(3), "waited for the server to close: {:?}", started.elapsed());
    assert_eq!(get(&m, r.id).received, 27);
    std::fs::remove_dir_all(&dir).unwrap();
}
