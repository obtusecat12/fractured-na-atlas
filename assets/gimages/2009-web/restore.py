"""Restore the original ZIP from the adjacent numbered parts. Requires Python 3."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

NAME = "2009-Web-101-150.zip"
DIGEST = "e9312980f7ad2844438c8d82d8baf4a0058a6177b91bb73b62907b85889e2230"


def restore():
    folder = Path(__file__).resolve().parent
    output = folder / NAME
    if output.exists():
        if sha256(output.read_bytes()).hexdigest() == DIGEST:
            print("Already verified:", output)
            return
        raise FileExistsError(f"Refusing to overwrite {output}")
    with TemporaryDirectory(dir=folder) as work:
        temp = Path(work) / NAME
        digest = sha256()
        with temp.open("wb") as stream:
            for number in range(29):
                data = (folder / f"{NAME}.part{number:02d}").read_bytes()
                digest.update(data)
                stream.write(data)
        if digest.hexdigest() != DIGEST:
            raise ValueError("ZIP checksum mismatch. Check parts 00 through 28.")
        with ZipFile(temp) as archive:
            bad = archive.testzip()
            if bad is not None:
                raise ValueError(f"Corrupt ZIP entry: {bad}")
        temp.rename(output)
    print("Verified:", output)


if __name__ == "__main__":
    restore()
